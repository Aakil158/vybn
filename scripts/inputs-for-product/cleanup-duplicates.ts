// @ts-nocheck
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');

dotenv.config({ path: '.env.local' });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const BUCKET = 'product-gallery';

async function main() {
  console.log('🧹 Starting Cleanup: Move files & Remove duplicates\n');

  // Step 1: Fetch all products
  const { data: products, error: prodError } = await supabase
    .from('products')
    .select('id, slug, name');
  
  if (prodError) {
    console.error('❌ Error fetching products:', prodError);
    return;
  }

  console.log(`📦 Found ${products.length} products\n`);

  let movedFiles = 0;
  let deletedMedia = 0;
  let fixedPrices = 0;

  for (const product of products) {
    console.log(`\n🔹 Processing: ${product.name}`);

    // Fetch all media for this product
    const { data: media, error: mediaError } = await supabase
      .from('product_media')
      .select('*')
      .eq('product_id', product.id)
      .order('position', { ascending: true });

    if (mediaError || !media || media.length === 0) {
      console.log('  ⏭️  No media found');
      continue;
    }

    const seenUrls = new Map(); // URL+VariantID -> first media ID
    const toDelete = [];
    const toUpdate = [];

    for (const item of media) {
      // 1. Check if URL contains /imports/
      let newUrl = item.url;
      let needsMove = false;

      if (item.url && item.url.includes('/imports/')) {
        const urlParts = item.url.split('/product-gallery/');
        if (urlParts.length === 2) {
          const relativePath = urlParts[1]; // imports/slug/sub/file
          
          if (relativePath.startsWith('imports/')) {
            const newRelativePath = relativePath.replace('imports/', ''); // slug/sub/file
            
            // Move in storage
            const { error: moveError } = await supabase.storage
              .from(BUCKET)
              .move(relativePath, newRelativePath);
            
            if (moveError) {
              // File might already be moved or not exist
              if (!moveError.message.includes('not found')) {
                console.warn(`  ⚠️  Move error: ${moveError.message}`);
              }
              // Update URL anyway (file might be at destination)
              newUrl = item.url.replace('/imports/', '/');
              needsMove = true;
            } else {
              console.log(`  🚚 Moved: ${relativePath} -> ${newRelativePath}`);
              newUrl = item.url.replace('/imports/', '/');
              needsMove = true;
              movedFiles++;
            }
          }
        }
      }

      // 2. Update URL if moved
      if (needsMove) {
        toUpdate.push({ id: item.id, url: newUrl });
      }

      // 3. Check for duplicates
      const key = `${newUrl}|${item.variant_id || 'null'}`;
      
      if (seenUrls.has(key)) {
        // Duplicate found - mark for deletion
        toDelete.push(item.id);
        console.log(`  🗑️  Duplicate found: ${item.id}`);
      } else {
        seenUrls.set(key, item.id);
      }
    }

    // Execute updates
    for (const upd of toUpdate) {
      await supabase
        .from('product_media')
        .update({ url: upd.url })
        .eq('id', upd.id);
    }

    // Execute deletions
    if (toDelete.length > 0) {
      const { error: delError } = await supabase
        .from('product_media')
        .delete()
        .in('id', toDelete);
      
      if (delError) {
        console.error(`  ❌ Delete error: ${delError.message}`);
      } else {
        console.log(`  ✅ Deleted ${toDelete.length} duplicate media entries`);
        deletedMedia += toDelete.length;
      }
    }

    // Fix product prices
    const { data: variants } = await supabase
      .from('product_variants')
      .select('base_price, selling_price')
      .eq('product_id', product.id)
      .eq('is_available', true);
    
    if (variants && variants.length > 0) {
      const minBase = Math.min(...variants.map(v => v.base_price));
      const minSelling = Math.min(...variants.map(v => v.selling_price));
      
      const { data: currentProduct } = await supabase
        .from('products')
        .select('base_price, selling_price')
        .eq('id', product.id)
        .single();
      
      if (currentProduct && 
          (currentProduct.base_price !== minBase || currentProduct.selling_price !== minSelling)) {
        await supabase
          .from('products')
          .update({ 
            base_price: minBase, 
            selling_price: minSelling 
          })
          .eq('id', product.id);
        
        console.log(`  💰 Fixed price: ₹${minSelling}`);
        fixedPrices++;
      }
    }
  }

  console.log(`\n✅ Cleanup Complete!`);
  console.log(`📊 Files Moved: ${movedFiles}`);
  console.log(`📊 Duplicate Media Deleted: ${deletedMedia}`);
  console.log(`📊 Prices Fixed: ${fixedPrices}`);
}

main().catch(console.error);
