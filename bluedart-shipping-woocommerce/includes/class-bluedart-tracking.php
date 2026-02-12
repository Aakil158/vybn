<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class BlueDart_Tracking {
    
    public static function init() {
        // Add shortcode for tracking form
        add_shortcode( 'bluedart_tracking', array( __CLASS__, 'render_tracking_form' ) );
        
        // AJAX handler for tracking
        add_action( 'wp_ajax_bluedart_track_shipment', array( __CLASS__, 'ajax_track_shipment' ) );
        add_action( 'wp_ajax_nopriv_bluedart_track_shipment', array( __CLASS__, 'ajax_track_shipment' ) );
        
        // Add tracking info to admin order page
        add_action( 'add_meta_boxes', array( __CLASS__, 'add_tracking_meta_box' ) );
        
        // AJAX handler for admin tracking refresh
        add_action( 'wp_ajax_bluedart_refresh_tracking', array( __CLASS__, 'ajax_refresh_tracking' ) );
    }
    
    /**
     * Add tracking meta box to admin order page
     */
    public static function add_tracking_meta_box() {
        $screen = class_exists( '\Automattic\WooCommerce\Internal\DataStores\Orders\CustomOrdersTableController' ) && wc_get_container()->get( \Automattic\WooCommerce\Internal\DataStores\Orders\CustomOrdersTableController::class )->custom_orders_table_usage_is_enabled()
            ? wc_get_page_screen_id( 'shop-order' )
            : 'shop_order';
            
        add_meta_box(
            'bluedart_tracking_info_box',
            __( 'BlueDart Tracking Details', 'bluedart-wc' ),
            array( __CLASS__, 'render_admin_tracking_box' ),
            $screen,
            'normal',
            'default'
        );
    }
   
    
    /**
     * Render admin tracking meta box
     */
    public static function render_admin_tracking_box( $post_or_order_object ) {
        $order = ( $post_or_order_object instanceof WP_Post ) 
            ? wc_get_order( $post_or_order_object->ID ) 
            : $post_or_order_object;
            
        if ( ! $order ) {
            echo '<p>Unable to load order.</p>';
            return;
        }
        
        $order_id = $order->get_id();
        $awb = $order->get_meta( '_bluedart_awb' );
        
        if ( ! $awb ) {
            echo '<p>No AWB number found for this order.</p>';
            return;
        }
        
        // Get cached tracking data
        $cached_tracking = $order->get_meta( '_bluedart_tracking_data' );
        $last_updated = $order->get_meta( '_bluedart_tracking_updated' );
        
        ?>
        <div id="bluedart-admin-tracking">
            <style>
                .bd-admin-tracking { font-size: 13px; }
                .bd-tracking-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; }
                .bd-tracking-header h4 { margin: 0; }
                .bd-refresh-btn { padding: 5px 15px; font-size: 12px; }
                .bd-tracking-table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
                .bd-tracking-table th, .bd-tracking-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                .bd-tracking-table th { background: #f5f5f5; font-weight: 600; }
                .bd-timeline-item { border-left: 2px solid #ddd; padding-left: 15px; padding-bottom: 15px; position: relative; margin-left: 10px; }
                .bd-timeline-item:last-child { border-left-color: transparent; padding-bottom: 0; }
                .bd-timeline-item::before { content: ''; position: absolute; left: -6px; top: 0; width: 10px; height: 10px; border-radius: 50%; background: #000; border: 2px solid #fff; }
                .bd-timeline-item.delivered::before { background: #4caf50; }
                .bd-timeline-item.pickup::before { background: #2196f3; }
                .bd-timeline-item.transit::before { background: #ff9800; }
                .bd-timeline-date { font-size: 11px; color: #666; margin-bottom: 3px; }
                .bd-timeline-status { font-weight: 600; font-size: 13px; color: #333; margin-bottom: 3px; }
                .bd-timeline-location { font-size: 12px; color: #666; }
                .bd-last-updated { font-size: 11px; color: #999; margin-top: 5px; }
                .bd-tracking-spinner { display: none; border: 3px solid #f3f3f3; border-top: 3px solid #0073aa; border-radius: 50%; width: 20px; height: 20px; animation: spin 1s linear infinite; }
                @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            </style>
            
            <div class="bd-admin-tracking">
                <div class="bd-tracking-header">
                    <h4>Shipment Tracking</h4>
                    <div>
                        <span class="bd-tracking-spinner" id="bd-admin-spinner"></span>
                        <button type="button" class="button bd-refresh-btn" id="bd-refresh-tracking" data-order-id="<?php echo esc_attr($order_id); ?>" data-awb="<?php echo esc_attr($awb); ?>">
                            Refresh Tracking
                        </button>
                    </div>
                </div>
                
                <div id="bd-tracking-content">
                    <?php if ( $cached_tracking && is_array($cached_tracking) ): ?>
                        <?php self::render_tracking_details( $cached_tracking, $awb ); ?>
                        <?php if ( $last_updated ): ?>
                            <p class="bd-last-updated">Last updated: <?php echo esc_html( date('F j, Y g:i A', strtotime($last_updated)) ); ?></p>
                        <?php endif; ?>
                    <?php else: ?>
                        <p>No tracking information available. Click "Refresh Tracking" to fetch latest data.</p>
                    <?php endif; ?>
                </div>
            </div>
            
            <script>
            jQuery(document).ready(function($) {
                $('#bd-refresh-tracking').on('click', function() {
                    var btn = $(this);
                    var orderId = btn.data('order-id');
                    var awb = btn.data('awb');
                    
                    btn.prop('disabled', true);
                    $('#bd-admin-spinner').show();
                    
                    $.post(ajaxurl, {
                        action: 'bluedart_refresh_tracking',
                        order_id: orderId,
                        awb: awb,
                        nonce: '<?php echo wp_create_nonce('bluedart_admin_tracking'); ?>'
                    }, function(response) {
                        btn.prop('disabled', false);
                        $('#bd-admin-spinner').hide();
                        
                        if (response.success) {
                            $('#bd-tracking-content').html(response.data.html);
                        } else {
                            alert('Error: ' + response.data);
                        }
                    }).fail(function() {
                        btn.prop('disabled', false);
                        $('#bd-admin-spinner').hide();
                        alert('Failed to refresh tracking. Please try again.');
                    });
                });
            });
            </script>
        </div>
        <?php
    }
    
    /**
     * Render tracking details HTML
     */
    private static function render_tracking_details( $tracking_data, $awb ) {
    ?>
    <table class="bd-tracking-table">
        <tbody>
            <tr>
                <th width="30%">AWB Number</th>
                <td><strong><?php echo esc_html($awb); ?></strong></td>
            </tr>
            <tr>
                <th>Service</th>
                <td><?php echo esc_html($tracking_data['service'] ?? 'N/A'); ?></td>
            </tr>
            <tr>
                <th>Status</th>
                <td><strong><?php echo esc_html($tracking_data['status'] ?? 'N/A'); ?></strong></td>
            </tr>
            <tr>
                <th>Weight</th>
                <td>
                    <?php 
                    $weight = $tracking_data['weight'] ?? 'N/A';
                    if ($weight !== 'N/A') {
                        $weight_num = floatval($weight);
                        $grams = $weight_num * 1000;
                        if ($grams > 1000) {
                            echo number_format($weight_num, 2) . ' kg';
                        } else {
                            echo number_format($grams, 0) . ' g';
                        }
                    } else {
                        echo 'N/A';
                    }
                    ?>
                </td>
            </tr>
            <tr>
                <th>Origin</th>
                <td><?php echo esc_html($tracking_data['origin'] ?? 'N/A'); ?></td>
            </tr>
            <tr>
                <th>Destination</th>
                <td><?php echo esc_html($tracking_data['destination'] ?? 'N/A'); ?></td>
            </tr>
            <tr>
                <th>Pickup Date</th>
                <td>
                    <?php 
                    $pickup = $tracking_data['pickup_date'] ?? 'N/A';
                    if (!empty($tracking_data['pickup_time']) && $tracking_data['pickup_time'] !== 'N/A') {
                        $pickup .= ' at ' . $tracking_data['pickup_time'];
                    }
                    echo esc_html($pickup);
                    ?>
                </td>
            </tr>
         
            <?php if (!empty($tracking_data['received_by'])): ?>
            <tr>
                <th>Received By</th>
                <td><?php echo esc_html($tracking_data['received_by']); ?></td>
            </tr>
            <?php endif; ?>
        </tbody>
    </table>
    
    <?php if (!empty($tracking_data['timeline']) && is_array($tracking_data['timeline'])): ?>
        <h4 style="margin-top: 20px; margin-bottom: 10px;">Tracking Timeline</h4>
        <?php foreach ($tracking_data['timeline'] as $scan): ?>
            <?php
            $item_class = '';
            if ($scan['type'] === 'DL') $item_class = 'delivered';
            elseif ($scan['type'] === 'PU') $item_class = 'pickup';
            else $item_class = 'transit';
            ?>
            <div class="bd-timeline-item <?php echo esc_attr($item_class); ?>">
                <div class="bd-timeline-date"><?php echo esc_html($scan['date'] . ' at ' . $scan['time']); ?></div>
                <div class="bd-timeline-status"><?php echo esc_html($scan['scan']); ?></div>
                <div class="bd-timeline-location">📍 <?php echo esc_html($scan['location']); ?></div>
            </div>
        <?php endforeach; ?>
    <?php endif; ?>
    
    <p style="margin-top: 15px;">
        <a href="https://www.bluedart.com/web/guest/trackdartresult?trackFor=0&trackNo=<?php echo esc_attr($awb); ?>" target="_blank" class="button button-primary">
            Track on BlueDart Website →
        </a>
    </p>
    <?php
}
    
    /**
     * AJAX handler to refresh tracking in admin
     */
    public static function ajax_refresh_tracking() {
        check_ajax_referer( 'bluedart_admin_tracking', 'nonce' );
        
        if ( ! current_user_can( 'edit_shop_orders' ) ) {
            wp_send_json_error( 'Insufficient permissions' );
        }
        
        $order_id = isset($_POST['order_id']) ? intval($_POST['order_id']) : 0;
        $awb = isset($_POST['awb']) ? sanitize_text_field($_POST['awb']) : '';
        
        if ( ! $order_id || ! $awb ) {
            wp_send_json_error( 'Invalid order ID or AWB' );
        }
        
        $order = wc_get_order( $order_id );
        if ( ! $order ) {
            wp_send_json_error( 'Order not found' );
        }
        
        // Fetch fresh tracking data
        $api = new BlueDart_API();
        $tracking_data = $api->get_tracking( $awb, $order_id );
        
        if ( is_wp_error( $tracking_data ) ) {
            wp_send_json_error( $tracking_data->get_error_message() );
        }
        
        // Store tracking data in order meta
        $order->update_meta_data( '_bluedart_tracking_data', $tracking_data );
        $order->update_meta_data( '_bluedart_tracking_updated', current_time('mysql') );
        
        // Store expected delivery if available
        if ( !empty($tracking_data['expected_delivery']) ) {
            $order->update_meta_data( '_bluedart_expected_delivery', $tracking_data['expected_delivery'] );
        }
        
        $order->save();
        
        // Generate HTML
        ob_start();
        self::render_tracking_details( $tracking_data, $awb );
        echo '<p class="bd-last-updated">Last updated: ' . esc_html( date('F j, Y g:i A') ) . '</p>';
        $html = ob_get_clean();
        
        wp_send_json_success( array( 'html' => $html ) );
    }
    
    /**
     * Render public tracking form shortcode
     */
    public static function render_tracking_form() {
        ob_start();
        ?>
        <div id="bluedart-tracking-container">
            <style>
                #bluedart-tracking-container { 
                    max-width: 100%;
                    margin: 0 auto; 
                }
                
                .tracking-card { 
                    padding: 40px;
                }
                
                .result-card {
                    background: #fff;
                    border: 1px solid #ddd;
                    padding: 30px;
                    display: none;
                }
                
                .tracking-card h1 { 
                    color: #000;
                    margin-bottom: 10px;
                    font-size: 24px;
                }
                
                .subtitle { 
                    color: #666; 
                    margin-bottom: 25px; 
                    font-size: 14px; 
                }
                
                .form-group { 
                    margin-bottom: 20px; 
                }
                
                .form-group label { 
                    display: block; 
                    margin-bottom: 6px; 
                    color: #333; 
                    font-weight: 500; 
                    font-size: 13px; 
                }
                
                .form-group input { 
                    width: 100%; 
                    padding: 12px; 
                    border: 1px solid #ccc; 
                    font-size: 14px;
                    box-sizing: border-box;
                }
                
                .form-group input:focus { 
                    outline: none; 
                    border-color: #000; 
                }
                
                .custom-button { 
                    background: #000; 
                    color: #fff; 
                    padding: 12px 24px; 
                    border: none; 
                    cursor: pointer; 
                    font-size: 14px;
                    text-decoration: none;
                    display: inline-block;
                    transition: background 0.3s;
                }
                
                .custom-button:hover { 
                    background: #333; 
                }
                
                .custom-button:disabled { 
                    opacity: 0.5; 
                    cursor: not-allowed; 
                }
                
                .order-header {
                    border-bottom: 1px solid #eee;
                    padding-bottom: 20px;
                    margin-bottom: 25px;
                }
                
                .error-message { 
                    background: #ffebee; 
                    color: #c62828; 
                    padding: 12px; 
                    border-left: 4px solid #c62828; 
                    margin-top: 15px;
                    display: none;
                }
                
                .loading { 
                    text-align: center; 
                    padding: 20px; 
                    display: none; 
                }
                
                .spinner { 
                    border: 3px solid #eee; 
                    border-top: 3px solid #000; 
                    border-radius: 50%; 
                    width: 30px; 
                    height: 30px; 
                    animation: spin 1s linear infinite; 
                    margin: 0 auto 10px;
                }
                
                @keyframes spin { 
                    0% { transform: rotate(0deg); } 
                    100% { transform: rotate(360deg); } 
                }
                
                /* Table styles */
                .table-wrapper {
                    margin-top: 10px;
                    overflow-x: auto;
                }
                
                table.order-table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 14px;
                }
                
                .order-table th,
                .order-table td {
                    border: 1px solid #ddd;
                    padding: 8px 10px;
                    text-align: left;
                }
                
                .order-table th {
                    background-color: #f5f5f5;
                    font-weight: 600;
                    width: 35%;
                }
                
                .table-section-title {
                    font-size: 14px;
                    font-weight: 600;
                    margin-top: 20px;
                    margin-bottom: 8px;
                    color: #333;
                }
                
                .tracking-box {
                    background: #f8f8f8;
                    border: 1px solid #eee;
                    padding: 20px;
                    margin: 20px 0;
                    display: none;
                }
                
                .awb-number {
                    font-size: 18px;
                    font-weight: 600;
                    margin: 8px 0 12px 0;
                }
                
                /* Timeline styles */
                .timeline-item {
                    border-left: 2px solid #ddd;
                    padding-left: 20px;
                    padding-bottom: 20px;
                    position: relative;
                    margin-left: 10px;
                }
                
                .timeline-item:last-child {
                    border-left-color: transparent;
                    padding-bottom: 0;
                }
                
                .timeline-item::before {
                    content: '';
                    position: absolute;
                    left: -6px;
                    top: 0;
                    width: 10px;
                    height: 10px;
                    border-radius: 50%;
                    background: #000;
                    border: 2px solid #fff;
                }
                
                .timeline-item.delivered::before {
                    background: #4caf50;
                }
                
                .timeline-item.pickup::before {
                    background: #2196f3;
                }
                
                .timeline-item.transit::before {
                    background: #ff9800;
                }
                
                .timeline-date {
                    font-size: 12px;
                    color: #666;
                    margin-bottom: 4px;
                }
                
                .timeline-status {
                    font-weight: 600;
                    font-size: 14px;
                    color: #333;
                    margin-bottom: 4px;
                }
                
                .timeline-location {
                    font-size: 13px;
                    color: #666;
                }
                
                @media (max-width: 600px) {
                    .tracking-card,
                    .result-card {
                        padding: 20px;
                    }
                }
            </style>
            
            <div class="tracking-card" id="bd-search-form">
                <h1>Track Your Order</h1>
                <p class="subtitle">Enter your order details to track your BlueDart shipment</p>
                
                <form id="bd-tracking-form">
                    <div class="form-group">
                        <label for="bd-order-id">Order Number</label>
                        <input type="text" id="bd-order-id" placeholder="e.g., 12345" required />
                    </div>
                    
                    <div class="form-group">
                        <label for="bd-email">Email Address</label>
                        <input type="email" id="bd-email" placeholder="your.email@example.com" required />
                    </div>
                    
                    <button type="submit" class="custom-button" id="bd-track-btn">Track Order</button>
                </form>
                
                <div class="loading" id="bd-loading">
                    <div class="spinner"></div>
                    <p>Fetching your order details...</p>
                </div>
                
                <div class="error-message" id="bd-error"></div>
            </div>
            
            <div class="result-card" id="bd-result">
                <div class="order-header">
                    <h1 id="bd-result-title"></h1>
                    <div class="order-date" id="bd-order-date"></div>
                </div>
                
                <div id="bd-result-content"></div>
                
                <button onclick="location.reload()" class="custom-button" style="margin-top: 25px;">Track Another Order</button>
            </div>
        </div>
        
       <script>
jQuery(document).ready(function($) {
    $('#bd-tracking-form').on('submit', function(e) {
        e.preventDefault();
        
        const orderId = $('#bd-order-id').val().trim();
        const email = $('#bd-email').val().trim();
        
        if (!orderId || !email) {
            showError('Please enter both order number and email');
            return;
        }
        
        $('#bd-track-btn').prop('disabled', true);
        $('#bd-loading').show();
        $('#bd-error').hide();
        
        $.post('<?php echo admin_url('admin-ajax.php'); ?>', {
            action: 'bluedart_track_shipment',
            order_id: orderId,
            email: email,
            nonce: '<?php echo wp_create_nonce('bluedart_track'); ?>'
        }, function(response) {
            $('#bd-loading').hide();
            $('#bd-track-btn').prop('disabled', false);
            
            if (response.success) {
                displayResults(response.data);
            } else {
                showError(response.data || 'Failed to fetch tracking information');
            }
        }).fail(function() {
            $('#bd-loading').hide();
            $('#bd-track-btn').prop('disabled', false);
            showError('Connection error. Please try again.');
        });
    });
    
    function showError(message) {
        $('#bd-error').text(message).show();
    }
    
    function formatWeight(weight) {
        if (!weight || weight === 'N/A') return 'N/A';
        
        // Convert to number and assume it's in kg from API
        let weightNum = parseFloat(weight);
        if (isNaN(weightNum)) return weight;
        
        // Convert kg to grams
        let grams = weightNum * 1000;
        
        // If more than 1000g, show in kg
        if (grams > 1000) {
            return weightNum.toFixed(2) + ' kg';
        } else {
            return grams.toFixed(0) + ' g';
        }
    }
    
    function displayResults(data) {
    $('#bd-search-form').hide();
    $('#bd-result').show();
    
    // Header
    $('#bd-result-title').text('Order #' + data.order_id);
    
    // FIXED: Use order_date for "Ordered on"
    let orderDateText = '';
    if (data.order_date && data.order_date !== 'N/A' && data.order_date !== '') {
        orderDateText = 'Ordered on ' + formatDate(data.order_date);
    } else if (data.pickup_date && data.pickup_date !== 'N/A' && data.pickup_date !== '') {
        orderDateText = 'Ordered on ' + formatDate(data.pickup_date);
    } else {
        orderDateText = 'Order information';
    }
    $('#bd-order-date').text(orderDateText);
    
    let html = '';
    
    // Order Details Table
    html += '<div class="table-section-title">Order Details</div>';
    html += '<div class="table-wrapper">';
    html += '<table class="order-table"><tbody>';
    html += '<tr><th>Order Number</th><td>#' + data.order_id + '</td></tr>';
    html += '<tr><th>Waybill Number</th><td>' + data.awb + '</td></tr>';
    html += '<tr><th>Service</th><td>' + (data.service || 'N/A') + '</td></tr>';
    html += '<tr><th>Weight</th><td>' + formatWeight(data.weight) + '</td></tr>';
    html += '<tr><th>Status</th><td><strong>' + (data.status || 'N/A') + '</strong></td></tr>';
    html += '</tbody></table>';
    html += '</div>';
    
    // Delivery Details Table (NO CUSTOMER DETAILS)
    html += '<div class="table-section-title">Delivery Details</div>';
    html += '<div class="table-wrapper">';
    html += '<table class="order-table"><tbody>';
    html += '<tr><th>From</th><td>' + (data.origin || 'N/A') + '</td></tr>';
    html += '<tr><th>To</th><td>' + (data.destination || 'N/A') + '</td></tr>';
    
    let pickupDate = data.pickup_date || 'N/A';
    if (data.pickup_time && data.pickup_time !== '' && data.pickup_time !== 'N/A') {
        pickupDate += ' at ' + data.pickup_time;
    }
    html += '<tr><th>Pickup Date</th><td>' + pickupDate + '</td></tr>';
    
    // FIXED: Expected Delivery Date - show it properly
    if (data.expected_delivery && data.expected_delivery !== 'N/A' && data.expected_delivery !== '' && data.expected_delivery.trim() !== '') {
        html += '<tr><th>Expected Delivery</th><td><strong style="color: #2196f3; font-size: 15px;">' + data.expected_delivery + '</strong></td></tr>';
    }
    
    html += '</tbody></table>';
    html += '</div>';
    
    // BlueDart Tracking Box
    html += '<div class="tracking-box" style="display: block;">';
    html += '<div class="table-section-title">BlueDart Tracking</div>';
    html += '<div style="margin-top: 8px; color: #666; font-size: 13px;">AWB Number</div>';
    html += '<div class="awb-number">' + data.awb + '</div>';
    html += '<div style="margin-top: 15px; color: #666; font-size: 13px;">Delivery Status</div>';
    html += '<div style="font-size: 15px; margin-bottom: 15px;"><strong>' + (data.status || 'N/A') + '</strong></div>';
    html += '<a href="https://www.bluedart.com/web/guest/trackdartresult?trackFor=0&trackNo=' + data.awb + '" target="_blank" class="custom-button">Track on BlueDart →</a>';
    html += '</div>';
    
    // Timeline
    if (data.timeline && data.timeline.length > 0) {
        html += '<div class="table-section-title" style="margin-top: 25px;">Tracking Timeline</div>';
        
        data.timeline.forEach(function(scan) {
            let itemClass = '';
            if (scan.type === 'DL') itemClass = 'delivered';
            else if (scan.type === 'PU') itemClass = 'pickup';
            else itemClass = 'transit';
            
            html += '<div class="timeline-item ' + itemClass + '">';
            html += '<div class="timeline-date">' + scan.date + ' at ' + scan.time + '</div>';
            html += '<div class="timeline-status">' + scan.scan + '</div>';
            html += '<div class="timeline-location">📍 ' + scan.location + '</div>';
            html += '</div>';
        });
    }
    
    $('#bd-result-content').html(html);
}

    
    function formatDate(dateString) {
        if (!dateString || dateString === 'N/A' || dateString === '') return '';
        
        try {
            // Try parsing different date formats
            let date;
            
            // Check if format is DD-MMM-YY (e.g., 06-JAN-26)
            if (dateString.match(/^\d{2}-[A-Z]{3}-\d{2}$/)) {
                const parts = dateString.split('-');
                const day = parts[0];
                const monthMap = {
                    'JAN': '01', 'FEB': '02', 'MAR': '03', 'APR': '04',
                    'MAY': '05', 'JUN': '06', 'JUL': '07', 'AUG': '08',
                    'SEP': '09', 'OCT': '10', 'NOV': '11', 'DEC': '12'
                };
                const month = monthMap[parts[1]];
                const year = '20' + parts[2]; // Convert YY to YYYY
                date = new Date(year + '-' + month + '-' + day);
            } else {
                // Try standard parsing
                date = new Date(dateString.replace(' ', 'T'));
            }
            
            if (isNaN(date.getTime())) {
                return dateString; // Return original if parsing fails
            }
            
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch (e) {
            return dateString;
        }
    }
});
</script>

        <?php
        return ob_get_clean();
    }
    
    /**
     * AJAX handler for customer tracking
     */
    public static function ajax_track_shipment() {
    check_ajax_referer( 'bluedart_track', 'nonce' );
    
    $order_id = isset($_POST['order_id']) ? sanitize_text_field($_POST['order_id']) : '';
    $email = isset($_POST['email']) ? sanitize_email($_POST['email']) : '';
    
    if (empty($order_id) || empty($email)) {
        wp_send_json_error('Order ID and email are required');
    }
    
    // Get order
    $order = wc_get_order($order_id);
    
    if (!$order) {
        wp_send_json_error('Order not found');
    }
    
    // Verify email matches
    if (strtolower($order->get_billing_email()) !== strtolower($email)) {
        wp_send_json_error('Email does not match order records');
    }
    
    // Get AWB
    $awb = $order->get_meta('_bluedart_awb');
    
    if (empty($awb)) {
        wp_send_json_error('No tracking information available for this order');
    }
    
    // Try to get cached tracking data first
    $tracking_data = $order->get_meta('_bluedart_tracking_data');
    $last_updated = $order->get_meta('_bluedart_tracking_updated');
    
    // If no cache or cache is older than 6 hours, fetch fresh data
    $should_fetch = true;
    if ($tracking_data && $last_updated) {
        $cache_age = time() - strtotime($last_updated);
        if ($cache_age < 21600) { // 6 hours
            $should_fetch = false;
        }
    }
    
    if ($should_fetch) {
        // Fetch tracking from BlueDart API
        $api = new BlueDart_API();
        $fresh_tracking = $api->get_tracking($awb, $order_id);
        
        if (!is_wp_error($fresh_tracking)) {
            $tracking_data = $fresh_tracking;
            
            // Store in order meta
            $order->update_meta_data('_bluedart_tracking_data', $tracking_data);
            $order->update_meta_data('_bluedart_tracking_updated', current_time('mysql'));
            
            // Store expected delivery if available
            if (!empty($tracking_data['expected_delivery'])) {
                $order->update_meta_data('_bluedart_expected_delivery', $tracking_data['expected_delivery']);
            }
            
            $order->save();
        } else if (!$tracking_data) {
            // No cache and API failed
            wp_send_json_error($fresh_tracking->get_error_message());
        }
        // If API failed but we have cache, continue with cached data
    }
    
    // Make sure tracking_data is an array
    if (!is_array($tracking_data)) {
        $tracking_data = array();
    }
    
    // Add order ID to response
    $tracking_data['order_id'] = $order_id;
    
    // CRITICAL FIX: Add order date to response
    $order_date = $order->get_date_created();
    if ($order_date) {
        $tracking_data['order_date'] = $order_date->date('Y-m-d H:i:s');
    }
    
    // CRITICAL FIX: Make sure expected_delivery is in the response
    if (empty($tracking_data['expected_delivery'])) {
        $stored_edd = $order->get_meta('_bluedart_expected_delivery');
        if ($stored_edd) {
            $tracking_data['expected_delivery'] = $stored_edd;
        }
    }
    
    wp_send_json_success($tracking_data);
}
}
