// @ts-nocheck
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');
const { createClient } = require('@supabase/supabase-js');
const slugify = require('slugify');
const dotenv = require('dotenv');

dotenv.config({ path: '.env.local' });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const BUCKET = 'product-gallery';
const CSV_FILE_PATH = path.join(__dirname, 'VYBN data.csv');
const WC_CSV_PATH = path.join(__dirname, 'wc-product-export-10-2-2026-1770745142104.csv');
const CATEGORIES_JSON = path.join(__dirname, 'categories_rows.json');
const VARIANT_ATTRS_JSON = path.join(__dirname, 'variant_attributes_rows.json');

const clean = (str) => (str ? String(str).trim() : '');
const generateSlug = (name) => slugify(name, { lower: true, strict: true });

const imageCache = new Map();
const uploadedUrls = new Set();

// ============ UPLOAD IMAGE ============
async function uploadImage(url, productSlug, colorSlug = '', sizeSlug = '') {
  const cleanUrl = clean(url);
  if (!cleanUrl) return null;
  
  const cacheKey = `${productSlug}|${colorSlug}|${sizeSlug}|${cleanUrl}`;
  if (imageCache.has(cacheKey)) return imageCache.get(cacheKey);

  try {
    const filename = path.basename(cleanUrl).split('?')[0];
    
    let storagePath;
    if (colorSlug || sizeSlug) {
      const variantFolder = [colorSlug, sizeSlug].filter(Boolean).join('-');
      storagePath = `${productSlug}/${variantFolder}/${filename}`;
    } else {
      storagePath = `${productSlug}/main/${filename}`;
    }

    console.log(`    📥 Downloading ${path.basename(cleanUrl)}...`);
    const response = await fetch(cleanUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    const buffer = Buffer.from(await response.arrayBuffer());
    
    console.log(`    📤 Uploading to ${storagePath}...`);
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, buffer, { 
        contentType: response.headers.get('content-type') || 'image/jpeg',
        upsert: true 
      });
    
    if (error) throw error;
    
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
    console.log(`    ✅ Uploaded`);
    
    imageCache.set(cacheKey, data.publicUrl);
    return data.publicUrl;
  } catch (e) {
    console.error(`    ❌ Upload failed: ${e.message}`);
    return null;
  }
}

// ============ LINK IMAGE ============
async function linkImage(productId, variantId, url, position = 0) {
  if (!url) return;
  
  const linkKey = `${productId}|${variantId || 'null'}|${url}`;
  if (uploadedUrls.has(linkKey)) {
    return; // Already linked
  }

  try {
    const { data: existing } = await supabase
      .from('product_media')
      .select('id')
      .eq('product_id', productId)
      .filter('variant_id', variantId ? 'eq' : 'is', variantId)
      .eq('url', url)
      .maybeSingle();

    if (!existing) {
      await supabase.from('product_media').insert({
        product_id: productId,
        variant_id: variantId,
        url: url,
        media_type: 'image',
        position: position,
        is_featured: position === 0
      });
      console.log(`    🔗 Linked image #${position + 1}`);
    }
    
    uploadedUrls.add(linkKey);
  } catch (e) {
    console.error(`    ❌ Link error: ${e.message}`);
  }
}

// ============ BUILD LOOKUPS ============
function buildCategoryLookup(json) {
  const lookup = new Map();
  for (const cat of json) {
    lookup.set(cat.name.toLowerCase(), cat.id);
    lookup.set(cat.slug.toLowerCase(), cat.id);
  }
  return lookup;
}

function matchColor(csvColor, colorValues) {
  if (!csvColor) return null;
  const norm = csvColor.trim().toLowerCase();
  for (const [name] of Object.entries(colorValues)) {
    if (name.toLowerCase() === norm) return name;
  }
  return csvColor.trim();
}

function matchSize(csvSize, sizeValues) {
  if (!csvSize) return null;
  const norm = csvSize.trim().toUpperCase();
  for (const [name, code] of Object.entries(sizeValues)) {
    if (name.toLowerCase() === csvSize.trim().toLowerCase()) return name;
    if (String(code).toUpperCase() === norm) return name;
  }
  return csvSize.trim();
}

// ============ WC DATA MANAGER ============
class WcDataManager {
  constructor(csvPath, colorValues, sizeValues) {
    this.parentsByName = new Map();
    this.colorValues = colorValues;
    this.sizeValues = sizeValues;
    this.load(csvPath);
  }

  load(csvPath) {
    if (!fs.existsSync(csvPath)) {
      console.warn(`⚠️  WC CSV not found at ${csvPath}`);
      return;
    }
    
    const content = fs.readFileSync(csvPath, 'utf-8');
    const records = parse(content, { 
      columns: true, 
      skip_empty_lines: true, 
      relax_column_count: true, 
      bom: true 
    });

    const tempVars = [];
    for (const r of records) {
      const type = clean(r.Type).toLowerCase();
      if (type === 'variable' || type === 'simple') {
        const name = clean(r.Name);
        this.parentsByName.set(name, {
          record: r,
          name: name,
          variations: [],
          images: clean(r.Images).split(',').map(s => s.trim()).filter(Boolean)
        });
      } else if (type === 'variation') {
        tempVars.push(r);
      }
    }

    for (const v of tempVars) {
      const parentName = clean(v.Parent);
      let parent = this.parentsByName.get(parentName);
      
      if (!parent) {
        for (const [, p] of this.parentsByName) {
          if (p.record.ID === parentName || p.record.SKU === parentName) {
            parent = p;
            break;
          }
        }
      }
      
      if (parent) {
        const attrs = {};
        for (let i = 1; i <= 5; i++) {
          const name = clean(v[`Attribute ${i} name`]);
          const val = clean(v[`Attribute ${i} value(s)`]);
          if (name && val) {
            if (name.toLowerCase() === 'color') 
              attrs['Color'] = matchColor(val, this.colorValues) || val;
            else if (name.toLowerCase() === 'size') 
              attrs['Size'] = matchSize(val, this.sizeValues) || val;
            else attrs[name] = val;
          }
        }
        
        parent.variations.push({
          record: v,
          attributes: attrs,
          gallery: clean(v['Woo Variation Gallery Images'])
            .split(',')
            .map(s => s.trim())
            .filter(Boolean)
        });
      }
    }
    
    console.log(`📦 Loaded ${this.parentsByName.size} WC products\n`);
  }

  getParent(name) {
    return this.parentsByName.get(name);
  }
}

// ============ MAIN IMPORT LOGIC ============
async function main() {
  console.log('🚀 VYBN Product Import - FINAL VERSION\n');
  console.log('═══════════════════════════════════════════\n');

  const categoriesJson = JSON.parse(fs.readFileSync(CATEGORIES_JSON, 'utf-8'));
  const variantAttrsJson = JSON.parse(fs.readFileSync(VARIANT_ATTRS_JSON, 'utf-8'));
  
  const categoryLookup = buildCategoryLookup(categoriesJson);
  
  let colorValues = {}, sizeValues = {};
  for (const attr of variantAttrsJson) {
    const vals = typeof attr.values === 'string' ? JSON.parse(attr.values) : attr.values;
    if (attr.name === 'Color') colorValues = vals;
    else if (attr.name === 'Size') sizeValues = vals;
  }

  const wcData = new WcDataManager(WC_CSV_PATH, colorValues, sizeValues);
  
  const fileContent = fs.readFileSync(CSV_FILE_PATH, 'utf-8');
  const records = parse(fileContent, { 
    columns: true, 
    skip_empty_lines: true, 
    trim: true, 
    bom: true 
  });

  const productGroups = [];
  for (const record of records) {
    const type = clean(record.Type).toLowerCase();
    if (type === 'variable' || type === 'simple') {
      productGroups.push({ parent: record, variations: [] });
    } else if (type === 'variation') {
      if (productGroups.length > 0) {
        productGroups[productGroups.length - 1].variations.push(record);
      }
    }
  }

  console.log(`📦 Processing ${productGroups.length} products...\n`);

  let stats = { products: 0, variants: 0, images: 0, errors: 0 };

  for (let i = 0; i < productGroups.length; i++) {
    const { parent, variations } = productGroups[i];
    const name = clean(parent.Name);
    
    console.log(`\n[${i + 1}/${productGroups.length}] 📦 ${name}`);
    
    const slug = generateSlug(name);
    const sku = clean(parent.SKU) || `VYBN-${slug}`;
    
    const categoryName = clean(parent.Categories).split(',')[0].trim();
    const categoryId = categoryLookup.get(categoryName.toLowerCase());

    const wcParent = wcData.getParent(name);
    
    let basePrice = parseFloat(parent['Regular price']) || 0;
    let sellingPrice = parseFloat(parent['Sale price']) || 0;
    
    if (basePrice === 0 && variations.length > 0) {
      basePrice = parseFloat(variations[0]['Regular price']) || 0;
      sellingPrice = parseFloat(variations[0]['Sale price']) || 0;
    }
    
    if (sellingPrice === 0) sellingPrice = basePrice;

    const productPayload = {
      name,
      slug,
      sku,
      category_id: categoryId,
      base_price: basePrice,
      selling_price: sellingPrice,
      short_description: clean(parent.Description).substring(0, 500),
      long_description: clean(parent.Description),
      is_active: true,
      track_inventory: true,
      stock_quantity: parseInt(parent.Stock) || 100,
      has_variants: variations.length > 0,
      updated_at: new Date().toISOString()
    };

    let productId = null;
    try {
      const { data, error } = await supabase
        .from('products')
        .upsert(productPayload, { onConflict: 'sku' })
        .select('id')
        .single();
      
      if (error) throw error;
      productId = data.id;
      stats.products++;
      console.log(`  ✅ Product upserted`);
    } catch (e) {
      console.error(`  ❌ Product error: ${e.message}`);
      stats.errors++;
      continue;
    }

    // Upload parent images
    if (wcParent && wcParent.images.length > 0) {
      console.log(`  🖼️  Uploading ${wcParent.images.length} parent images`);
      for (let k = 0; k < wcParent.images.length; k++) {
        const publicUrl = await uploadImage(wcParent.images[k], slug);
        if (publicUrl) {
          await linkImage(productId, null, publicUrl, k);
          stats.images++;
        }
      }
    }

    // Process variants
    if (variations.length > 0) {
      console.log(`  🔧 Processing ${variations.length} variants`);
      
      for (const v of variations) {
        const attrs = {};
        const a1n = clean(v['Attribute 1 name']);
        const a1v = clean(v['Attribute 1 value(s)']);
        const a2n = clean(v['Attribute 2 name']);
        const a2v = clean(v['Attribute 2 value(s)']);

        if (a1n && a1v) {
          if (a1n.toLowerCase() === 'color') attrs['Color'] = matchColor(a1v, colorValues) || a1v;
          else if (a1n.toLowerCase() === 'size') attrs['Size'] = matchSize(a1v, sizeValues) || a1v;
          else attrs[a1n] = a1v;
        }
        
        if (a2n && a2v) {
          if (a2n.toLowerCase() === 'color') attrs['Color'] = matchColor(a2v, colorValues) || a2v;
          else if (a2n.toLowerCase() === 'size') attrs['Size'] = matchSize(a2v, sizeValues) || a2v;
          else attrs[a2n] = a2v;
        }

        const colorSlug = attrs['Color'] ? generateSlug(attrs['Color']) : '';
        const sizeSlug = attrs['Size'] ? generateSlug(attrs['Size']) : '';
        
        let varSku = clean(v.SKU);
        if (!varSku) varSku = `${sku}-${colorSlug || 'def'}-${sizeSlug || 'def'}`;

        const varPrice = parseFloat(v['Regular price']) || basePrice;
        const varSalePrice = parseFloat(v['Sale price']) || varPrice;

        const varPayload = {
          product_id: productId,
          sku: varSku,
          variant_attributes: attrs,
          base_price: varPrice,
          selling_price: varSalePrice,
          price_adjustment: 0,
          stock_quantity: parseInt(v.Stock) || 100,
          is_available: true,
          updated_at: new Date().toISOString()
        };

        let variantId = null;
        try {
          // ✅ FIXED: Use SKU as conflict target (not product_id+variant_attributes)
          const { data, error } = await supabase
            .from('product_variants')
            .upsert(varPayload, { onConflict: 'sku' })
            .select('id')
            .single();
          
          if (error) throw error;
          variantId = data.id;
          stats.variants++;
        } catch (e) {
          console.error(`    ❌ Variant error [${varSku}]: ${e.message}`);
          console.error(`       Attributes: ${JSON.stringify(attrs)}`);
          stats.errors++;
          continue;
        }

        // Upload variant images
        if (wcParent && variantId) {
          const wcVar = wcParent.variations.find(wv => {
            return Object.entries(attrs).every(([k, v]) => {
              const wcVal = wv.attributes[k];
              return wcVal && wcVal.toLowerCase() === v.toLowerCase();
            });
          });

          if (wcVar && wcVar.gallery.length > 0) {
            console.log(`    🖼️  Uploading ${wcVar.gallery.length} variant images [${colorSlug}-${sizeSlug}]`);
            for (let g = 0; g < wcVar.gallery.length; g++) {
              const publicUrl = await uploadImage(wcVar.gallery[g], slug, colorSlug, sizeSlug);
              if (publicUrl) {
                await linkImage(productId, variantId, publicUrl, g);
                stats.images++;
              }
            }
          }
        }
      }

      // Update parent product price to minimum variant price
      const { data: variants } = await supabase
        .from('product_variants')
        .select('base_price, selling_price')
        .eq('product_id', productId)
        .eq('is_available', true);
      
      if (variants && variants.length > 0) {
        const minBase = Math.min(...variants.map(v => v.base_price));
        const minSelling = Math.min(...variants.map(v => v.selling_price));
        
        await supabase
          .from('products')
          .update({ 
            base_price: minBase, 
            selling_price: minSelling 
          })
          .eq('id', productId);
        
        console.log(`  💰 Updated product price: ₹${minSelling}`);
      }
    }
  }

  console.log(`\n═══════════════════════════════════════════`);
  console.log(`✅ Import Complete!`);
  console.log(`═══════════════════════════════════════════`);
  console.log(`📊 Products:  ${stats.products}`);
  console.log(`📊 Variants:  ${stats.variants}`);
  console.log(`📊 Images:    ${stats.images}`);
  console.log(`📊 Errors:    ${stats.errors}`);
  console.log(`═══════════════════════════════════════════\n`);
}

main().catch(console.error);
