<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class BlueDart_Orders {

    public static function init() {
    // Add Meta Boxes
    add_action( 'add_meta_boxes', array( __CLASS__, 'add_meta_boxes' ) );
    
    // Handle Action Buttons (Ajax/Post)
    add_action( 'wp_ajax_bluedart_generate_waybill', array( __CLASS__, 'handle_generate_waybill' ) );
    add_action( 'wp_ajax_bluedart_register_pickup', array( __CLASS__, 'handle_register_pickup' ) );
    add_action( 'wp_ajax_bluedart_cancel_pickup', array( __CLASS__, 'handle_cancel_pickup' ) );  
    add_action( 'wp_ajax_bluedart_cancel_awb', array( __CLASS__, 'handle_cancel_awb' ) );        
    add_action( 'wp_ajax_bluedart_fetch_edd', array( __CLASS__, 'handle_fetch_edd' ) ); // New AJAX for EDD fetch
    
    // Handle label download
    add_action( 'admin_init', array( __CLASS__, 'check_download_label' ) );
    
    // Order Columns
    add_filter( 'manage_edit-shop_order_columns', array( __CLASS__, 'add_order_column' ) );
    add_action( 'manage_shop_order_posts_custom_column', array( __CLASS__, 'render_order_column' ), 10, 2 );
    add_action( 'wp_ajax_bluedart_download_label', array( __CLASS__, 'ajax_download_label' ) );
}


    public static function check_download_label() {
    if ( isset($_GET['action']) && $_GET['action'] === 'bluedart_download_label' ) {
        self::handle_download_label();
    }
}

    public static function add_meta_boxes() {
    // Get the screen
    $screen = wc_get_container()->get( \Automattic\WooCommerce\Internal\DataStores\Orders\CustomOrdersTableController::class )->custom_orders_table_usage_is_enabled()
        ? wc_get_page_screen_id( 'shop-order' )
        : 'shop_order';
    
    add_meta_box(
        'bluedart_shipping_box',
        __( 'BlueDart Shipping', 'bluedart-wc' ),
        array( __CLASS__, 'render_meta_box' ),
        $screen,
        'side',
        'high'
    );
}


    public static function render_meta_box( $post_or_order_object ) {
    // Get order object (HPOS compatible)
    $order = ( $post_or_order_object instanceof WP_Post ) 
        ? wc_get_order( $post_or_order_object->ID ) 
        : $post_or_order_object;
    
    if ( ! $order ) {
        echo '<p>Unable to load order.</p>';
        return;
    }
    
    $order_id = $order->get_id();
    $awb = $order->get_meta( '_bluedart_awb' );
    $pickup_token = $order->get_meta( '_bluedart_pickup_token' );
    
    // Check for PDF existence (File based or legacy meta based)
    $pdf_exists = false;
    
    // 1. Check file based
    $upload_dir = wp_upload_dir();
    $file_path = $upload_dir['basedir'] . '/bluedart_labels/label-' . $awb . '.pdf';
    if ( $awb && file_exists( $file_path ) ) {
        $pdf_exists = true;
    } 
    // 2. Check legacy meta based
    elseif ( $order->get_meta( '_bluedart_label_pdf' ) ) {
        $pdf_exists = true;
    }
    
    echo '<div class="bluedart-actions">';
    
    if ( $awb ) {
        // AWB exists - show tracking and management options
        echo '<div style="margin-bottom:15px; padding:10px; background:#f0f0f0; border-left:3px solid #2271b1;">';
        echo '<p style="margin:0;"><strong>AWB Number:</strong><br><span style="font-size:16px; color:#2271b1;">' . esc_html( $awb ) . '</span></p>';
        
        // Expected Delivery Display
        $edd = $order->get_meta( '_bluedart_expected_delivery' );
        if ( $edd ) {
            echo '<p style="margin:5px 0 0 0; font-size:13px;"><strong>Expected Delivery:</strong> ' . esc_html( $edd ) . '</p>';
        } else {
            // EDD Missing - Show Fetch Button
            echo '<p style="margin:5px 0 0 0;"><button type="button" class="button button-small" id="bluedart-fetch-edd" data-order-id="' . $order_id . '">📅 Fetch Expected Delivery</button></p>';
        } 
        
        echo '</div>';
        
        // Track Shipment Button
        echo '<p><a href="https://www.bluedart.com/web/guest/trackdartresult?trackFor=0&trackNo=' . esc_attr($awb) . '" target="_blank" class="button button-primary" style="width:100%; text-align:center;">📦 Track Shipment</a></p>';
        
        // Download Label Button (only if PDF exists)
        if ( $pdf_exists ) {
            $label_url = wp_nonce_url(
                admin_url( 'admin-ajax.php?action=bluedart_download_label&order_id=' . $order_id ),
                'bluedart_download_label_' . $order_id
            );
            echo '<p><a href="' . esc_url( $label_url ) . '" class="button button-primary" target="_blank">📄 Download Shipping Label</a></p>';
        } else {
            echo '<p><em>Label PDF not available</em></p>';
        }
        
        // Pickup Status Section
        echo '<hr style="margin:15px 0;">';
        
        if ( $pickup_token ) {
            // Pickup already registered
            echo '<div style="padding:10px; background:#d4edda; border-left:3px solid #28a745; margin-bottom:10px;">';
            echo '<p style="margin:0; color:#155724;"><strong>✓ Pickup Registered</strong><br>Token: <strong>' . esc_html($pickup_token) . '</strong></p>';
            echo '</div>';
            
            // Cancel Pickup Button
            echo '<p><button type="button" class="button" id="bluedart-cancel-pickup" data-order-id="' . $order_id . '" data-token="' . esc_attr($pickup_token) . '" style="width:100%;">❌ Cancel Pickup</button></p>';
        } else {
            // Pickup not registered yet
            echo '<p><button type="button" class="button button-primary" id="bluedart-register-pickup" data-order-id="' . $order_id . '" style="width:100%;">📞 Register Pickup</button></p>';
            echo '<p style="font-size:11px; color:#666; margin-top:2px;"><em>Note: Pickup will be scheduled for 2 hours from now.</em></p>';
        }
        
        // Cancel AWB Button
        echo '<hr style="margin:15px 0;">';
        echo '<p><button type="button" class="button" id="bluedart-cancel-awb" data-order-id="' . $order_id . '" data-awb="' . esc_attr($awb) . '" style="width:100%; color:#dc3545;">🗑️ Cancel AWB</button></p>';
        
        // JavaScript for Pickup Registration
        ?>
        <script type="text/javascript">
        jQuery(document).ready(function($) {
            // Register Pickup
            $('#bluedart-register-pickup').on('click', function() {
                if (!confirm('Register pickup for this shipment?')) return;
                
                var btn = $(this);
                btn.prop('disabled', true).text('Registering...');
                
                $.post(ajaxurl, {
                    action: 'bluedart_register_pickup',
                    order_id: btn.data('order-id'),
                    nonce: '<?php echo wp_create_nonce( "bluedart_ops" ); ?>'
                }, function(response) {
                    if(response.success) {
                        alert('✓ Pickup Registered!\nToken: ' + response.data.token);
                        location.reload();
                    } else {
                        btn.prop('disabled', false).text('📞 Register Pickup');
                        alert('Error: ' + response.data);
                    }
                });
            });
            
            // Cancel Pickup
            $('#bluedart-cancel-pickup').on('click', function() {
                if (!confirm('Are you sure you want to cancel the pickup request?')) return;
                
                var btn = $(this);
                btn.prop('disabled', true).text('Cancelling...');
                
                $.post(ajaxurl, {
                    action: 'bluedart_cancel_pickup',
                    order_id: btn.data('order-id'),
                    token: btn.data('token'),
                    nonce: '<?php echo wp_create_nonce( "bluedart_ops" ); ?>'
                }, function(response) {
                    if(response.success) {
                        alert('✓ Pickup cancelled successfully!');
                        location.reload();
                    } else {
                        btn.prop('disabled', false).text('❌ Cancel Pickup');
                        alert('Error: ' + response.data);
                    }
                });
            });
            
            // Cancel AWB
            $('#bluedart-cancel-awb').on('click', function() {
                if (!confirm('⚠️ WARNING: Cancel this AWB?\n\nThis will permanently cancel the waybill. You will need to generate a new AWB for this order.')) return;
                
                var btn = $(this);
                btn.prop('disabled', true).text('Cancelling...');
                
                $.post(ajaxurl, {
                    action: 'bluedart_cancel_awb',
                    order_id: btn.data('order-id'),
                    awb: btn.data('awb'),
                    nonce: '<?php echo wp_create_nonce( "bluedart_ops" ); ?>'
                }, function(response) {
                    if(response.success) {
                        alert('✓ AWB cancelled successfully!');
                        location.reload();
                    } else {
                        btn.prop('disabled', false).text('🗑️ Cancel AWB');
                        alert('Error: ' + response.data);
                    }
                });
            });

            // Fetch Expected Delivery Date
            $('#bluedart-fetch-edd').on('click', function() {
                var btn = $(this);
                btn.prop('disabled', true).text('Fetching...');
                
                $.post(ajaxurl, {
                    action: 'bluedart_fetch_edd',
                    order_id: btn.data('order-id'),
                    nonce: '<?php echo wp_create_nonce( "bluedart_ops" ); ?>'
                }, function(response) {
                    if(response.success) {
                        alert('✓ Date Fetched: ' + response.data.edd);
                        location.reload();
                    } else {
                        btn.prop('disabled', false).text('📅 Fetch Expected Delivery');
                        alert('Error: ' + response.data);
                    }
                });
            });
        });
        </script>
        <?php
        
    } else {
        // No AWB - show generation form
        echo '<p style="padding:10px; background:#fff3cd; border-left:3px solid #ffc107; margin-bottom:15px;">No AWB generated yet. Configure options below and generate waybill.</p>';
        
        echo '<button type="button" class="button button-primary" id="bluedart-generate-awb" data-order-id="' . $order_id . '" style="width:100%; padding:10px; font-size:14px;">🚀 Generate Waybill</button>';
        echo '<div id="bluedart-message" style="margin-top:10px;"></div>';
        
        // Options UI
        $default_prod = get_option('bluedart_product_code', 'A');
        $default_sub = get_option('bluedart_sub_product_code', 'P');
        ?>
        <div style="margin-top:15px; border-top:1px solid #eee; padding-top:10px;">
            <p class="form-field" style="margin-bottom:10px;">
                <label for="bd_product_code" style="display:block; font-weight:bold; margin-bottom:5px;">Product Code:</label>
                <select id="bd_product_code" style="width:100%;">
                    <option value="A" <?php selected($default_prod, 'A'); ?>>Apex (A)</option>
                    <option value="D" <?php selected($default_prod, 'D'); ?>>Domestic (D)</option>
                </select>
            </p>
            <p class="form-field" style="margin-bottom:10px;">
                <label for="bd_sub_product" style="display:block; font-weight:bold; margin-bottom:5px;">Sub-Product Code:</label>
                <select id="bd_sub_product" style="width:100%;">
                    <option value="P" <?php selected($default_sub, 'P'); ?>>Prepaid (P)</option>
                    <option value="C" <?php selected($default_sub, 'C'); ?>>COD (C)</option>
                </select>
            </p>
            <p class="form-field" style="margin-bottom:10px;">
                <label for="bd_product_type" style="display:block; font-weight:bold; margin-bottom:5px;">Product Type:</label>
                <select id="bd_product_type" style="width:100%;">
                    <option value="1">Non-Document (Dutiable)</option>
                    <option value="0">Document (Non-Dutiable)</option>
                </select>
            </p>
        </div>

        <script type="text/javascript">
        jQuery(document).ready(function($) {
            $('#bluedart-generate-awb').on('click', function() {
                var btn = $(this);
                btn.prop('disabled', true).text('Generating...');
                
                var product = $('#bd_product_code').val();
                var sub_product = $('#bd_sub_product').val();
                var type = $('#bd_product_type').val();
                
                $.post(ajaxurl, {
                    action: 'bluedart_generate_waybill',
                    order_id: btn.data('order-id'),
                    product: product,
                    sub_product: sub_product,
                    type: type,
                    nonce: '<?php echo wp_create_nonce( "bluedart_ops" ); ?>'
                }, function(response) {
                    if(response.success) {
                        $('#bluedart-message').html('<span style="color:green; font-weight:bold;">✓ AWB Generated! Reloading...</span>');
                        setTimeout(function(){ location.reload(); }, 1000);
                    } else {
                        btn.prop('disabled', false).text('🚀 Generate Waybill');
                        $('#bluedart-message').html('<span style="color:red; font-weight:bold;">✗ ' + response.data + '</span>');
                    }
                });
            });
        });
        </script>
        <?php
    }
    
    echo '</div>';
}
/**
 * Handle Cancel Pickup AJAX
 */
public static function handle_cancel_pickup() {
    check_ajax_referer( 'bluedart_ops', 'nonce' );
    
    $order_id = absint( $_POST['order_id'] );
    $token = sanitize_text_field( $_POST['token'] );
    
    $api = new BlueDart_API();
    $result = $api->cancel_pickup( $token );
    
    if ( is_wp_error( $result ) ) {
        wp_send_json_error( $result->get_error_message() );
        return;
    }
    
    // Remove pickup token from order
    $order = wc_get_order( $order_id );
    $order->delete_meta_data( '_bluedart_pickup_token' );
    $order->save();
    
    wp_send_json_success( array( 'message' => 'Pickup cancelled' ) );
}

/**
 * Handle Cancel AWB AJAX
 */
public static function handle_cancel_awb() {
    check_ajax_referer( 'bluedart_ops', 'nonce' );
    
    $order_id = absint( $_POST['order_id'] );
    $awb = sanitize_text_field( $_POST['awb'] );
    
    $api = new BlueDart_API();
    $result = $api->cancel_waybill( $awb );
    
    if ( is_wp_error( $result ) ) {
        wp_send_json_error( $result->get_error_message() );
        return;
    }
    
    // Remove AWB and label from order
    $order = wc_get_order( $order_id );
    $order->delete_meta_data( '_bluedart_awb' );
    $order->delete_meta_data( '_bluedart_label_pdf' );
    $order->delete_meta_data( '_bluedart_pickup_token' );
    $order->save();
    
    // Also delete local file if exists
    $upload_dir = wp_upload_dir();
    $file_path = $upload_dir['basedir'] . '/bluedart_labels/label-' . $awb . '.pdf';
    if ( file_exists( $file_path ) ) {
        unlink( $file_path );
    }
    
    wp_send_json_success( array( 'message' => 'AWB cancelled' ) );
}

/**
 * Handle Fetch Expected Delivery Date AJAX
 */
public static function handle_fetch_edd() {
    check_ajax_referer( 'bluedart_ops', 'nonce' );
    
    $order_id = absint( $_POST['order_id'] );
    $order = wc_get_order( $order_id );
    
    if ( ! $order ) {
        wp_send_json_error( 'Order not found' );
        return;
    }
    
    $product = get_option('bluedart_product_code', 'A'); // Default or fallback logic needed if not stored
    $sub_product = get_option('bluedart_sub_product_code', 'P');
    
    $store_postcode = WC()->countries->get_base_postcode();
    $customer_postcode = substr($order->get_shipping_postcode(), 0, 6);
    
    $total_weight = 0;
    foreach ( $order->get_items() as $item ) {
        $prod = $item->get_product();
        $w = $prod ? (float) $prod->get_weight() : 0.5;
        $total_weight += ($w * $item->get_quantity());
    }
    if($total_weight < 0.1) $total_weight = 0.5;
    
    $api = new BlueDart_API();
    $edd = $api->get_transit_time( 
        substr($store_postcode, 0, 6),
        $customer_postcode,
        $product,
        $sub_product,
        $total_weight
    );
    
    if ( $edd ) {
        $order->update_meta_data( '_bluedart_expected_delivery', $edd );
        $order->save();
        wp_send_json_success( array( 'edd' => $edd ) );
    } else {
        wp_send_json_error( 'Could not fetch date from API' );
    }
}


    public static function handle_register_pickup() {
        check_ajax_referer( 'bluedart_ops', 'nonce' );
        $order_id = absint( $_POST['order_id'] );
        $api = new BlueDart_API();
        
        $token = $api->register_pickup( $order_id );
        
        if ( is_wp_error( $token ) ) {
            wp_send_json_error( $token->get_error_message() );
        }
        
        $order = wc_get_order( $order_id );
        $order->update_meta_data( '_bluedart_pickup_token', $token );
        $order->save();
        
        wp_send_json_success( array( 'token' => $token ) );
    }

    public static function handle_generate_waybill() {
    check_ajax_referer( 'bluedart_ops', 'nonce' );
    
    $order_id = absint( $_POST['order_id'] );
    $product = sanitize_text_field( $_POST['product'] );
    $sub_product = sanitize_text_field( $_POST['sub_product'] );
    $type = intval( $_POST['type'] );
    
    $api = new BlueDart_API();
    
    $result = $api->generate_waybill( $order_id, $product, $sub_product, $type );
    
    if ( is_wp_error( $result ) ) {
        wp_send_json_error( $result->get_error_message() );
        return;
    }
    
    // Get the order object
    $order = wc_get_order( $order_id );
    
    // Save AWB number
    if ( isset($result['awb']) ) {
        $order->update_meta_data( '_bluedart_awb', $result['awb'] );
        
        // Fetch Transit Time (Expected Delivery Date)
        $store_postcode = WC()->countries->get_base_postcode();
        $customer_postcode = substr($order->get_shipping_postcode(), 0, 6);
        $total_weight = 0;
        foreach ( $order->get_items() as $item ) {
            $prod = $item->get_product();
            $w = $prod ? (float) $prod->get_weight() : 0.5;
            $total_weight += ($w * $item->get_quantity());
        }
        if($total_weight < 0.1) $total_weight = 0.5;

        $edd = $api->get_transit_time( 
            substr($store_postcode, 0, 6),
            $customer_postcode,
            $product,
            $sub_product,
            $total_weight
        );
        
        if ( $edd ) {
            $order->update_meta_data( '_bluedart_expected_delivery', $edd );
        }
    }
    
    // Save label PDF to File System
    if ( isset($result['label_pdf']) && !empty($result['label_pdf']) ) {
        $label_pdf_data = $result['label_pdf'];
        $binary = '';

        // Flatten byte array to binary string
        if ( is_array($label_pdf_data) ) {
            foreach ( array_chunk($label_pdf_data, 2000) as $chunk ) {
                $binary .= pack('C*', ...$chunk);
            }
        } else {
            $binary = $label_pdf_data;
        }

        // Setup Upload Directory
        $upload_dir = wp_upload_dir();
        $bd_label_dir = $upload_dir['basedir'] . '/bluedart_labels';
        
        if ( ! file_exists( $bd_label_dir ) ) {
            wp_mkdir_p( $bd_label_dir );
            // Secure the directory
            file_put_contents( $bd_label_dir . '/index.php', '<?php // Silence is golden' );
            file_put_contents( $bd_label_dir . '/.htaccess', 'Options -Indexes' );
        }
        
        $file_name = 'label-' . $result['awb'] . '.pdf';
        $file_path = $bd_label_dir . '/' . $file_name;
        
        if ( file_put_contents( $file_path, $binary ) ) {
            if ( defined('WP_DEBUG') && WP_DEBUG ) {
                error_log('[BlueDart] Order #' . $order_id . ' - Label PDF saved to ' . $file_path);
            }
        } else {
            error_log('[BlueDart] ERROR: Failed to write label PDF to ' . $file_path);
        }
    } else {
        if ( defined('WP_DEBUG') && WP_DEBUG ) {
            error_log('[BlueDart] Order #' . $order_id . ' - No Label PDF in response');
        }
    }
    
    $order->save();
    
    wp_send_json_success( array(
        'awb' => $result['awb'],
        'has_label' => true
    ) );
}
public static function handle_download_label() {
    // Verify nonce
    if ( ! isset($_GET['_wpnonce']) || ! wp_verify_nonce($_GET['_wpnonce'], 'bluedart_download_label') ) {
        wp_die('Security check failed');
    }
    
    $order_id = absint( $_GET['order_id'] );
    $order = wc_get_order( $order_id );
    
    if ( ! $order ) {
        wp_die('Order not found');
    }
    
    $label_pdf = $order->get_meta( '_bluedart_label_pdf' );
    
    if ( empty($label_pdf) ) {
        wp_die('Label not found. Please generate AWB first.');
    }
    
    // Decode Base64 to binary
    $pdf_content = base64_decode($label_pdf);
    
    if ( $pdf_content === false ) {
        wp_die('Invalid label data');
    }
    
    // Get AWB for filename
    $awb = $order->get_meta( '_bluedart_awb' );
    $filename = 'bluedart-label-' . ($awb ? $awb : $order_id) . '.pdf';
    
    // Set headers for PDF download
    header('Content-Type: application/pdf');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    header('Content-Length: ' . strlen($pdf_content));
    header('Cache-Control: private, max-age=0, must-revalidate');
    header('Pragma: public');
    
    // Output PDF content
    echo $pdf_content;
    exit;
}



    
    // Column Display
    public static function add_order_column( $columns ) {
        $columns['bluedart_status'] = __( 'BlueDart', 'bluedart-wc' );
        return $columns;
    }
    
    public static function render_order_column( $column, $post_id ) {
        if ( 'bluedart_status' === $column ) {
            $awb = get_post_meta( $post_id, '_bluedart_awb', true );
            if ( $awb ) {
                echo '<a href="https://www.bluedart.com/web/guest/trackdartresult?trackFor=0&trackNo=' . esc_attr( $awb ) . '" target="_blank">' . esc_html( $awb ) . '</a>';
            } else {
                echo '<span style="color:#999;">-</span>';
            }
        }
    }

    /**
 * Handle AJAX request to download label PDF
 */
public static function ajax_download_label() {
    // Security check
    if ( ! isset( $_GET['order_id'] ) || ! isset( $_GET['_wpnonce'] ) ) {
        wp_die( 'Invalid request' );
    }
    
    $order_id = intval( $_GET['order_id'] );
    check_ajax_referer( 'bluedart_download_label_' . $order_id );
    
    if ( ! current_user_can( 'edit_shop_orders' ) ) {
        wp_die( 'Unauthorized access' );
    }
    
    $order = wc_get_order( $order_id );
    if ( ! $order ) {
        wp_die( 'Order not found' );
    }
    
    $awb = $order->get_meta( '_bluedart_awb' );
    if ( ! $awb ) {
        wp_die( 'No AWB found for this order.' );
    }
    
    // Try to find the file
    $upload_dir = wp_upload_dir();
    $file_path = $upload_dir['basedir'] . '/bluedart_labels/label-' . $awb . '.pdf';
    
    if ( file_exists( $file_path ) ) {
        // Serve from file
        header( 'Content-Type: application/pdf' );
        header( 'Content-Disposition: attachment; filename="bluedart-label-' . $awb . '.pdf"' );
        header( 'Content-Length: ' . filesize( $file_path ) );
        readfile( $file_path );
        exit;
    }
    
    // Fallback: Check Order Meta (Legacy)
    $pdf_data_meta = $order->get_meta( '_bluedart_label_pdf' );
    if ( $pdf_data_meta ) {
        header( 'Content-Type: application/pdf' );
        header( 'Content-Disposition: attachment; filename="bluedart-label-' . $awb . '.pdf"' );
        header( 'Content-Length: ' . strlen( base64_decode( $pdf_data_meta ) ) );
        echo base64_decode( $pdf_data_meta );
        exit;
    }
    
    wp_die( 'Label PDF not found. Please regenerate the waybill.' );
}

}

