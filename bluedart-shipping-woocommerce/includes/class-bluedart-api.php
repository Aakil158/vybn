<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class BlueDart_API {
    
    private $login_id;
    private $license_key;
    private $customer_code;
    private $area_code;
    private $base_url;
    private $product_code;
    private $sub_product_code;
    private $client_id;
    private $client_secret;
    private $tracking_license_key;
    private $debug_mode;

    public function __construct() {
        $this->login_id = get_option('bluedart_login_id', '');
        $this->license_key = get_option('bluedart_license_key', '');
        $this->client_id = get_option('bluedart_client_id', '');
        $this->client_secret = get_option('bluedart_client_secret', '');
        $this->tracking_license_key = get_option('bluedart_tracking_license_key', '') ?: $this->license_key;
        $this->customer_code = get_option('bluedart_customer_code', '');
        $this->area_code = get_option('bluedart_area_code', '');
        $this->product_code = get_option('bluedart_product_code', 'A');
        $this->sub_product_code = get_option('bluedart_sub_product_code', 'P');
        $this->debug_mode = get_option('bluedart_debug_mode', 'no') === 'yes';
        $this->base_url = 'https://apigateway.bluedart.com';
    }

    private function log( $message, $data = null ) {
        if ( ! $this->debug_mode ) {
            return;
        }
        
        $log_message = '[BlueDart] ' . $message;
        
        if ( $data !== null ) {
            if ( is_array($data) || is_object($data) ) {
                $log_message .= "\n" . print_r($data, true);
            } else {
                $log_message .= ' ' . $data;
            }
        }
        
        error_log($log_message);
    }

    private function get_api_url( $endpoint ) {
        return $this->base_url . '/' . ltrim( $endpoint, '/' );
    }

    private function get_jwt_token() {
        $token = get_transient( 'bluedart_jwt_token' );
        if ( $token ) {
            $this->log('JWT Token retrieved from cache');
            return $token;
        }

        if ( ! $this->client_id || ! $this->client_secret ) {
            $this->log('ERROR: Client ID or Secret not configured');
            return '';
        }

        $url = $this->get_api_url( 'in/transportation/token/v1/login' );
        
        $this->log('Requesting JWT Token', array(
            'URL' => $url,
            'ClientID' => substr($this->client_id, 0, 10) . '...'
        ));
        
        $response = wp_remote_get( $url, array(
            'headers' => array(
                'ClientID' => $this->client_id,
                'clientSecret' => $this->client_secret
            ),
            'timeout' => 30
        ) );

        if ( is_wp_error( $response ) ) {
            $this->log('ERROR: JWT Request Failed', $response->get_error_message());
            return '';
        }

        $response_code = wp_remote_retrieve_response_code($response);
        $body = wp_remote_retrieve_body( $response );
        
        $this->log('JWT Response', array(
            'Status Code' => $response_code,
            'Response' => substr($body, 0, 200)
        ));
        
        $json = json_decode( $body, true );
        
        if ( isset( $json['JWTToken'] ) ) {
            set_transient( 'bluedart_jwt_token', $json['JWTToken'], 45 * MINUTE_IN_SECONDS );
            $this->log('JWT Token cached successfully', 'Token: ' . substr($json['JWTToken'], 0, 50) . '...');
            return $json['JWTToken'];
        }

        $this->log('ERROR: Failed to extract JWT Token');
        return '';
    }

    private function get_headers() {
        return array(
            'Content-Type' => 'application/json',
            'JWTToken'     => $this->get_jwt_token()
        );
    }

    private function split_full_address( $addr1, $addr2 = '' ) {
        $full_address = trim($addr1);
        if ( $addr2 ) {
            $full_address .= ', ' . trim($addr2);
        }
        
        if ( empty($full_address) ) {
            return array('', '', '');
        }
        
        $parts = array_map('trim', explode(',', $full_address));
        
        $line1 = '';
        $line2 = '';
        $line3 = '';
        
        foreach ($parts as $part) {
            if ( strlen($line1) == 0 ) {
                $line1 = substr($part, 0, 30);
            } elseif ( strlen($line1) + strlen($part) + 2 <= 30 ) {
                $line1 .= ', ' . $part;
            } elseif ( strlen($line2) == 0 ) {
                $line2 = substr($part, 0, 30);
            } elseif ( strlen($line2) + strlen($part) + 2 <= 30 ) {
                $line2 .= ', ' . $part;
            } elseif ( strlen($line3) == 0 ) {
                $line3 = substr($part, 0, 30);
            } elseif ( strlen($line3) + strlen($part) + 2 <= 30 ) {
                $line3 .= ', ' . $part;
            }
        }
        
        return array(
            substr($line1, 0, 30),
            substr($line2, 0, 30),
            substr($line3, 0, 30)
        );
    }

    public function generate_waybill( $order_id, $product_code = null, $sub_product_code = null, $product_type = 1 ) {
        $this->log('=== GENERATE WAYBILL START ===', 'Order ID: ' . $order_id);
        
        $order = wc_get_order( $order_id );
        if ( ! $order ) {
            $this->log('ERROR: Order not found');
            return new WP_Error( 'invalid_order', 'Order not found.' );
        }

        $p_code = $product_code ?: $this->product_code;
        $sp_code = $sub_product_code ?: $this->sub_product_code;
        $p_type = isset($product_type) ? (int)$product_type : 1;
        
        $this->log('Configuration', array(
            'Product Code' => $p_code,
            'Sub Product Code' => $sp_code,
            'Product Type' => $p_type
        ));
        
        $jwt_token = $this->get_jwt_token();
        if ( empty($jwt_token) ) {
            $this->log('ERROR: JWT Token authentication failed');
            return new WP_Error( 'auth_failed', 'Failed to get JWT Token. Check Client ID and Client Secret.' );
        }
        
        $items = array();
        $total_weight = 0;
        
        foreach ( $order->get_items() as $item_id => $item ) {
            $product = $item->get_product();
            $weight = $product ? (float) $product->get_weight() : 0.5;
            $qty = $item->get_quantity();
            $total_weight += ($weight * $qty);
            
            $items[] = array(
                'ItemID' => substr($item->get_name(), 0, 15),
                'ItemName' => substr($item->get_name(), 0, 30),
                'ItemValue' => round($order->get_item_total( $item, false, false ), 2),
                'Itemquantity' => $qty,
                'ProductDesc1' => substr($item->get_name(), 0, 30),
                'SKUNumber' => $product ? substr($product->get_sku(), 0, 20) : '',
                'TotalValue' => round($item->get_total(), 2),
                'InvoiceNumber' => substr($order->get_order_number(), 0, 20),
                'InvoiceDate' => '/Date(' . (current_time('timestamp') * 1000) . ')/',
                'CGSTAmount' => 0.0,
                'SGSTAmount' => 0.0,
                'IGSTAmount' => 0.0,
                'TaxableAmount' => 0.0,
                'cessAmount' => 0.0
            );
        }

        if ( $total_weight < 0.1 ) $total_weight = 0.5;
        
        $this->log('Order Items', array(
            'Item Count' => count($items),
            'Total Weight' => $total_weight . ' kg'
        ));
        
        list($s_addr1, $s_addr2, $s_addr3) = $this->split_full_address(
            $order->get_shipping_address_1(),
            $order->get_shipping_address_2()
        );
        
        $store_addr = WC()->countries->get_base_address();
        $store_addr_2 = WC()->countries->get_base_address_2();
        list($c_addr1, $c_addr2, $c_addr3) = $this->split_full_address($store_addr, $store_addr_2);
        
        $store_postcode = WC()->countries->get_base_postcode();
        $shipper_name = get_bloginfo( 'name' );
        $phone = get_option( 'bluedart_store_phone', '' );
    
        if ( empty($phone) || strlen($phone) < 10 ) {
            $this->log('ERROR: Store phone number missing or invalid');
            return new WP_Error( 
                'missing_phone', 
                'Store phone number is required. Please set it in WooCommerce → Settings → BlueDart → Store Phone Number.' 
            );
        }

        $this->log('Addresses', array(
            'Consignee' => array(
                'Name' => $order->get_shipping_first_name() . ' ' . $order->get_shipping_last_name(),
                'Address1' => $s_addr1,
                'Address2' => $s_addr2,
                'Address3' => $s_addr3,
                'Pincode' => $order->get_shipping_postcode(),
                'Phone' => $order->get_billing_phone()
            ),
            'Shipper' => array(
                'Name' => $shipper_name,
                'Address1' => $c_addr1,
                'Address2' => $c_addr2,
                'Address3' => $c_addr3,
                'Pincode' => $store_postcode,
                'Phone' => $phone
            )
        ));

        $payload = array(
            'Request' => array(
                'Consignee' => array(
                    'ConsigneeName' => substr($order->get_shipping_first_name() . ' ' . $order->get_shipping_last_name(), 0, 30),
                    'ConsigneeAddress1' => $s_addr1,
                    'ConsigneeAddress2' => $s_addr2,
                    'ConsigneeAddress3' => $s_addr3,
                    'ConsigneeAddressType' => '',
                    'ConsigneeAttention' => '',
                    'ConsigneeEmailID' => $order->get_billing_email(),
                    'ConsigneeGSTNumber' => '',
                    'ConsigneeLatitude' => '',
                    'ConsigneeLongitude' => '',
                    'ConsigneeMaskedContactNumber' => '',
                    'ConsigneeMobile' => substr($order->get_billing_phone(), 0, 15),
                    'ConsigneePincode' => substr($order->get_shipping_postcode(), 0, 6),
                    'ConsigneeTelephone' => ''
                ),
                'Returnadds' => array(
                    'ManifestNumber' => '',
                    'ReturnAddress1' => $c_addr1,
                    'ReturnAddress2' => $c_addr2,
                    'ReturnAddress3' => $c_addr3,
                    'ReturnContact' => substr($shipper_name, 0, 30),
                    'ReturnEmailID' => get_option('admin_email'),
                    'ReturnLatitude' => '',
                    'ReturnLongitude' => '',
                    'ReturnMaskedContactNumber' => '',
                    'ReturnMobile' => substr($phone, 0, 15),
                    'ReturnPincode' => substr($store_postcode, 0, 6),
                    'ReturnTelephone' => ''
                ),
                'Services' => array(
                    'AWBNo' => '',
                    'DeclaredValue' => array_sum(array_column($items, 'TotalValue')),
                    'ActualWeight' => (string) round($total_weight, 2),
                    'Commodity' => array(),
                    'CreditReferenceNo' => substr($order->get_order_number(), 0, 20),
                    'Dimensions' => array(),
                    'ECCN' => '',
                    'PDFOutputNotRequired' => false,
                    'PackType' => '',
                    'PickupDate' => '/Date(' . (current_time('timestamp') * 1000) . ')/',
                    'PickupTime' => date('Hi'),
                    'PieceCount' => (string) count($items),
                    'ProductCode' => $p_code,
                    'ProductType' => $p_type,
                    'RegisterPickup' => false,
                    'SpecialInstruction' => substr($order->get_customer_note(), 0, 50),
                    'SubProductCode' => $sp_code,
                    'OTPBasedDelivery' => 0,
                    'OTPCode' => '',
                    'itemdtl' => $items,
                    'noOfDCGiven' => 0
                ),
                'Shipper' => array(
                    'CustomerAddress1' => $c_addr1,
                    'CustomerAddress2' => $c_addr2,
                    'CustomerAddress3' => $c_addr3,
                    'CustomerCode' => substr($this->customer_code, 0, 6),
                    'CustomerEmailID' => get_option('admin_email'),
                    'CustomerGSTNumber' => '',
                    'CustomerLatitude' => '',
                    'CustomerLongitude' => '',
                    'CustomerMaskedContactNumber' => '',
                    'CustomerMobile' => substr($phone, 0, 15),
                    'CustomerName' => substr($shipper_name, 0, 30),
                    'CustomerPincode' => substr($store_postcode, 0, 6),
                    'CustomerTelephone' => '',
                    'IsToPayCustomer' => false,
                    'OriginArea' => substr($this->area_code, 0, 3),
                    'Sender' => substr($shipper_name, 0, 30),
                    'VendorCode' => substr($this->customer_code, 0, 6)
                )
            ),
            'Profile' => array(
                'Api_type' => 'S',
                'LicenceKey' => $this->license_key,
                'LoginID' => $this->login_id
            )
        );

        $url = $this->get_api_url('in/transportation/waybill/v1/GenerateWayBill');
        
        $this->log('API Request', array(
            'URL' => $url,
            'Payload' => json_encode($payload, JSON_PRETTY_PRINT)
        ));
        
        $response = wp_remote_post( $url, array(
            'headers' => $this->get_headers(),
            'body' => json_encode( $payload ),
            'timeout' => 120
        ) );

        if ( is_wp_error( $response ) ) {
            $this->log('ERROR: WP Remote Request Failed', $response->get_error_message());
            return $response;
        }

        $response_code = wp_remote_retrieve_response_code($response);
        $body = wp_remote_retrieve_body( $response );
        
        $this->log('API Response', array(
            'HTTP Status' => $response_code,
            'Response Body' => $body
        ));
        
        $json = json_decode( $body, true );

        if ( isset($json['GenerateWayBillResult']) ) {
            $result = $json['GenerateWayBillResult'];
            
            if ( isset($result['IsError']) && $result['IsError'] ) {
                $status = isset($result['Status'][0]) ? $result['Status'][0] : array();
                $error_msg = isset($status['StatusInformation']) ? $status['StatusInformation'] : 'Unknown Error';
                
                $this->log('ERROR: BlueDart API Error', array(
                    'Status Code' => isset($status['StatusCode']) ? $status['StatusCode'] : 'N/A',
                    'Error Message' => $error_msg
                ));
                
                return new WP_Error( 'api_error', 'BlueDart Error: ' . $error_msg );
            }
            
            $awb = $result['AWBNo'];
            $awb_print_content = $result['AWBPrintContent'];

            $this->log('SUCCESS: AWB Generated', array(
                'AWB Number' => $awb,
                'Label PDF' => isset($awb_print_content) ? 'YES (' . (is_array($awb_print_content) ? count($awb_print_content) : strlen($awb_print_content)) . ' bytes)' : 'NO'
            ));
            
            $this->log('=== GENERATE WAYBILL END ===');

            return array(
                'awb' => $awb,
                'label_pdf' => isset($awb_print_content) ? $awb_print_content : null
            );
        }

        $this->log('ERROR: Invalid API Response Structure');
        $this->log('=== GENERATE WAYBILL END ===');
        
        return new WP_Error( 'api_error', 'Invalid Response. Check debug.log for details.' );
    }

    public function register_pickup( $order_id ) {
        $this->log('=== REGISTER PICKUP START ===', 'Order ID: ' . $order_id);
        
        $order = wc_get_order( $order_id );
        $awb = $order->get_meta( '_bluedart_awb' );
        
        if ( ! $awb ) {
            $this->log('ERROR: No AWB found');
            return new WP_Error( 'no_awb', 'No AWB found for this order.' );
        }
        
        $this->log('AWB Number: ' . $awb);
        
        $phone = get_option( 'bluedart_store_phone', '' );
        
        if ( empty($phone) || strlen($phone) < 10 ) {
            $this->log('ERROR: Store phone number missing or invalid');
            return new WP_Error( 
                'missing_phone', 
                'Store phone number is required. Please set it in WooCommerce → Settings → BlueDart → Store Phone Number.' 
            );
        }
        
        $store_addr = WC()->countries->get_base_address();
        $store_addr_2 = WC()->countries->get_base_address_2();
        $store_postcode = WC()->countries->get_base_postcode();
        $shipper_name = get_bloginfo( 'name' );
        
        list($c_addr1, $c_addr2, $c_addr3) = $this->split_full_address($store_addr, $store_addr_2);
        
        $pickup_time = current_time('timestamp') + (2 * 3600);
        $pickup_date_ms = $pickup_time * 1000;
        
        $total_weight = 0;
        foreach ( $order->get_items() as $item ) {
            $product = $item->get_product();
            $weight = $product ? (float) $product->get_weight() : 0.5;
            $total_weight += ($weight * $item->get_quantity());
        }
        if($total_weight < 0.1) $total_weight = 0.5;

        $this->log('Pickup Details', array(
            'Pickup Date/Time' => date('Y-m-d H:i', $pickup_time),
            'Weight' => $total_weight . ' kg',
            'Pieces' => $order->get_item_count()
        ));

        $payload = array(
            'request' => array(
                'AWBNo' => array($awb),
                'AreaCode' => substr($this->area_code, 0, 3),
                'CISDDN' => false,
                'ContactPersonName' => substr($shipper_name, 0, 30),
                'CustomerAddress1' => $c_addr1,
                'CustomerAddress2' => $c_addr2,
                'CustomerAddress3' => $c_addr3,
                'CustomerCode' => substr($this->customer_code, 0, 6),
                'CustomerName' => substr($shipper_name, 0, 30),
                'CustomerPincode' => substr($store_postcode, 0, 6),
                'CustomerTelephoneNumber' => substr($phone, 0, 15),
                'DoxNDox' => '1',
                'EmailID' => get_option('admin_email'),
                'IsForcePickup' => false,
                'IsReversePickup' => false,
                'MobileTelNo' => substr($phone, 0, 15),
                'NumberofPieces' => $order->get_item_count(),
                'OfficeCloseTime' => '18:00',
                'PackType' => '',
                'ProductCode' => $this->product_code,
                'ReferenceNo' => substr($order->get_order_number(), 0, 20),
                'Remarks' => '',
                'RouteCode' => '',
                'ShipmentPickupDate' => '/Date(' . $pickup_date_ms . ')/',
                'ShipmentPickupTime' => date('H:i', $pickup_time),
                'SubProducts' => array('E-Tailing'),
                'VolumeWeight' => round($total_weight, 2),
                'WeightofShipment' => round($total_weight, 2),
                'isToPayShipper' => false
            ),
            'profile' => array(
                'Api_type' => 'S',
                'LicenceKey' => $this->license_key,
                'LoginID' => $this->login_id
            )
        );

        $url = $this->get_api_url('in/transportation/pickup/v1/RegisterPickup');
        
        $this->log('API Request', array(
            'URL' => $url,
            'Payload' => json_encode($payload, JSON_PRETTY_PRINT)
        ));

        $response = wp_remote_post( $url, array(
            'headers' => $this->get_headers(),
            'body'    => json_encode( $payload ),
            'timeout' => 45
        ) );

        if ( is_wp_error( $response ) ) {
            $this->log('ERROR: WP Remote Request Failed', $response->get_error_message());
            return $response;
        }
        
        $response_code = wp_remote_retrieve_response_code($response);
        $body = wp_remote_retrieve_body( $response );
        
        $this->log('API Response', array(
            'HTTP Status' => $response_code,
            'Response Body' => $body
        ));
        
        $json = json_decode( $body, true );
        
        if ( isset( $json['RegisterPickupResult']['TokenNumber'] ) ) {
            $this->log('SUCCESS: Pickup Registered', 'Token: ' . $json['RegisterPickupResult']['TokenNumber']);
            $this->log('=== REGISTER PICKUP END ===');
            return $json['RegisterPickupResult']['TokenNumber'];
        }
        
        if ( isset($json['RegisterPickupResult']['IsError']) && $json['RegisterPickupResult']['IsError'] ) {
            $status = isset($json['RegisterPickupResult']['Status'][0]) ? $json['RegisterPickupResult']['Status'][0] : array();
            $error_msg = isset($status['StatusInformation']) ? $status['StatusInformation'] : 'Unknown Error';
            
            $this->log('ERROR: BlueDart API Error', $error_msg);
            $this->log('=== REGISTER PICKUP END ===');
            
            return new WP_Error( 'pickup_error', 'BlueDart Pickup Error: ' . $error_msg );
        }
        
        $this->log('ERROR: Invalid API Response Structure');
        $this->log('=== REGISTER PICKUP END ===');
        
        return new WP_Error( 'api_error', 'Failed to register pickup. Response: ' . substr($body, 0, 300) );
    }

    public function cancel_waybill( $awb ) {
        $this->log('=== CANCEL WAYBILL START ===', 'AWB: ' . $awb);
        
        $payload = array(
            'Request' => array( 'AWBNo' => $awb ),
            'Profile' => array(
                'Api_type' => 'S',
                'LicenceKey' => $this->license_key,
                'LoginID' => $this->login_id
            )
        );

        $url = $this->get_api_url('in/transportation/waybill/v1/CancelWaybill');
        
        $this->log('API Request', array(
            'URL' => $url,
            'Payload' => json_encode($payload, JSON_PRETTY_PRINT)
        ));

        $response = wp_remote_post( $url, array(
            'headers' => $this->get_headers(),
            'body'    => json_encode( $payload ),
            'timeout' => 30
        ) );

        if ( is_wp_error( $response ) ) {
            $this->log('ERROR: WP Remote Request Failed', $response->get_error_message());
            $this->log('=== CANCEL WAYBILL END ===');
            return $response;
        }
        
        $response_code = wp_remote_retrieve_response_code($response);
        $body = wp_remote_retrieve_body( $response );
        
        $this->log('API Response', array(
            'HTTP Status' => $response_code,
            'Response Body' => $body
        ));
        
        $this->log('SUCCESS: Waybill Cancelled');
        $this->log('=== CANCEL WAYBILL END ===');
        
        return true; 
    }

    public function cancel_pickup( $token, $date_ms = null ) {
        $this->log('=== CANCEL PICKUP START ===', 'Token: ' . $token);
        
        if ( ! $date_ms ) $date_ms = current_time('timestamp') * 1000;
       
        $payload = array(
            'request' => array(
                'PickupRegistrationDate' => '/Date(' . $date_ms . ')/',
                'Remarks' => 'Cancelled by User',
                'TokenNumber' => $token
            ),
            'profile' => array(
                'Api_type' => 'S',
                'LicenceKey' => $this->license_key,
                'LoginID' => $this->login_id
            )
        );

        $url = $this->get_api_url('in/transportation/cancel-pickup/v1');
        
        $this->log('API Request', array(
            'URL' => $url,
            'Payload' => json_encode($payload, JSON_PRETTY_PRINT)
        ));

        $response = wp_remote_post( $url, array(
            'headers' => $this->get_headers(),
            'body'    => json_encode( $payload ),
            'timeout' => 30
        ) );

        if ( is_wp_error( $response ) ) {
            $this->log('ERROR: WP Remote Request Failed', $response->get_error_message());
            $this->log('=== CANCEL PICKUP END ===');
            return $response;
        }
        
        $response_code = wp_remote_retrieve_response_code($response);
        $body = wp_remote_retrieve_body( $response );
        
        $this->log('API Response', array(
            'HTTP Status' => $response_code,
            'Response Body' => $body
        ));
        
        $this->log('SUCCESS: Pickup Cancelled');
        $this->log('=== CANCEL PICKUP END ===');
        
        return true;
    }

    /**
     * Get shipment tracking information
     * NEW METHOD - ONLY ONE get_tracking() NOW!
     */
    public function get_tracking($awb, $order_id = null) {
        $this->log('=== GET TRACKING START ===', 'AWB: ' . $awb);
        
        global $wpdb;
        $table_name = $wpdb->prefix . 'bluedart_tracking_cache';
        
        // Check cache first (if less than 24 hours old)
        $cached = null;
        if ($order_id) {
            $cached = $wpdb->get_row($wpdb->prepare(
                "SELECT * FROM $table_name WHERE order_id = %d OR awb = %s ORDER BY updated_at DESC LIMIT 1",
                $order_id,
                $awb
            ));
        } else {
            $cached = $wpdb->get_row($wpdb->prepare(
                "SELECT * FROM $table_name WHERE awb = %s ORDER BY updated_at DESC LIMIT 1",
                $awb
            ));
        }
        
        // If cache exists and is less than 24 hours old, use it
        if ($cached) {
            $cache_age = time() - strtotime($cached->updated_at);
            if ($cache_age < 86400) { // 24 hours
                $this->log('Using cached tracking data', 'Age: ' . round($cache_age / 3600, 1) . ' hours');
                return json_decode($cached->tracking_data, true);
            }
        }
        
        $jwt_token = $this->get_jwt_token();
        
        if (empty($this->login_id) || empty($this->tracking_license_key) || empty($jwt_token)) {
            $this->log('ERROR: Tracking credentials not configured');
            // Return cached data if available, even if old
            if ($cached) {
                $this->log('Returning old cached data due to missing credentials');
                return json_decode($cached->tracking_data, true);
            }
            return new WP_Error('missing_credentials', 'BlueDart tracking credentials not configured');
        }
        
        $url = "https://apigateway.bluedart.com/in/transportation/tracking/v1/shipment";
        $url .= "?handler=tnt";
        $url .= "&loginid=" . urlencode($this->login_id);
        $url .= "&awb=awb";
        $url .= "&numbers=" . urlencode($awb);
        $url .= "&format=xml";
        $url .= "&lickey=" . urlencode($this->tracking_license_key);
        $url .= "&scan=1";
        $url .= "&action=custawbquery";
        $url .= "&verno=1.3";
        
        $this->log('Tracking API Request', $url);
        
        $response = wp_remote_get($url, array(
            'headers' => array(
                'Accept' => 'text/plain',
                'JWTToken' => $jwt_token
            ),
            'timeout' => 30
        ));
        
        if (is_wp_error($response)) {
            $this->log('ERROR: Tracking Request Failed', $response->get_error_message());
            // Return cached data if available
            if ($cached) {
                $this->log('Returning cached data due to API error');
                return json_decode($cached->tracking_data, true);
            }
            return $response;
        }
        
        $body = wp_remote_retrieve_body($response);
        $status_code = wp_remote_retrieve_response_code($response);
        
        $this->log('Tracking API Response', array(
            'Status Code' => $status_code,
            'Body' => substr($body, 0, 500)
        ));
        
        // Handle 500 errors with cached fallback
        if ($status_code === 500) {
            $this->log('ERROR: API returned 500 error - using cached data if available');
            if ($cached) {
                $this->log('Returning cached data due to 500 error');
                return json_decode($cached->tracking_data, true);
            }
            return new WP_Error('api_error', 'Tracking API is temporarily unavailable. Please try again later.');
        }
        
        if ($status_code !== 200) {
            $this->log('ERROR: Tracking API returned error status');
            // Return cached data if available
            if ($cached) {
                $this->log('Returning cached data due to non-200 status');
                return json_decode($cached->tracking_data, true);
            }
            return new WP_Error('api_error', 'Tracking API returned error: ' . $status_code);
        }
        
        // Parse XML response
        $result = $this->parse_tracking_xml($body);
        
        if (is_wp_error($result)) {
            $this->log('ERROR: XML Parsing Failed', $result->get_error_message());
            // Return cached data if available
            if ($cached) {
                $this->log('Returning cached data due to parsing error');
                return json_decode($cached->tracking_data, true);
            }
        } else {
            $this->log('SUCCESS: Tracking Data Parsed');
            
            // Store/update in cache
            if ($order_id) {
                $existing = $wpdb->get_var($wpdb->prepare(
                    "SELECT id FROM $table_name WHERE order_id = %d",
                    $order_id
                ));
                
                if ($existing) {
                    $wpdb->update(
                        $table_name,
                        array(
                            'awb' => $awb,
                            'tracking_data' => json_encode($result),
                            'updated_at' => current_time('mysql')
                        ),
                        array('id' => $existing),
                        array('%s', '%s', '%s'),
                        array('%d')
                    );
                    $this->log('Updated tracking cache for order', $order_id);
                } else {
                    $wpdb->insert(
                        $table_name,
                        array(
                            'order_id' => $order_id,
                            'awb' => $awb,
                            'tracking_data' => json_encode($result),
                            'created_at' => current_time('mysql'),
                            'updated_at' => current_time('mysql')
                        ),
                        array('%d', '%s', '%s', '%s', '%s')
                    );
                    $this->log('Stored tracking cache for order', $order_id);
                }
            }
        }
        
        $this->log('=== GET TRACKING END ===');
        
        return $result;
    }

    /**
     * Parse BlueDart tracking XML response
     */
    private function parse_tracking_xml($xml_string) {
        libxml_use_internal_errors(true);
        $xml = simplexml_load_string($xml_string);
        
        if ($xml === false) {
            return new WP_Error('xml_parse_error', 'Failed to parse tracking response');
        }
        
        if (!isset($xml->Shipment)) {
            return new WP_Error('no_data', 'No shipment data found');
        }
        
        $shipment = $xml->Shipment;
        
        // Build response array
        $data = array(
            'awb' => (string) $shipment['WaybillNo'],
            'ref_no' => (string) $shipment['RefNo'],
            'service' => (string) $shipment->Service,
            'status' => (string) $shipment->Status,
            'status_type' => (string) $shipment->StatusType,
            'origin' => (string) $shipment->Origin,
            'origin_code' => (string) $shipment->OriginAreaCode,
            'destination' => (string) $shipment->Destination,
            'destination_code' => (string) $shipment->DestinationAreaCode,
            'product_type' => (string) $shipment->ProductType,
            'sender' => (string) $shipment->SenderName,
            'recipient' => (string) $shipment->ToAttention,
            'weight' => (string) $shipment->Weight,
            'pickup_date' => (string) $shipment->PickUpDate,
            'pickup_time' => (string) $shipment->PickUpTime,
            'expected_delivery' => (string) $shipment->ExpectedDeliveryDate,
            'status_date' => (string) $shipment->StatusDate,
            'status_time' => (string) $shipment->StatusTime,
            'received_by' => (string) $shipment->ReceivedBy,
            'timeline' => array()
        );
        
        // Parse timeline scans
        if (isset($shipment->Scans->ScanDetail)) {
            foreach ($shipment->Scans->ScanDetail as $scan) {
                $data['timeline'][] = array(
                    'scan' => (string) $scan->Scan,
                    'code' => (string) $scan->ScanCode,
                    'type' => (string) $scan->ScanType,
                    'date' => (string) $scan->ScanDate,
                    'time' => (string) $scan->ScanTime,
                    'location' => (string) $scan->ScannedLocation,
                    'location_code' => (string) $scan->ScannedLocationCode
                );
            }
        }
        
        return $data;
    }

    public function get_transit_time( $pincode_from, $pincode_to, $product_code, $sub_product_code, $weight ) {
        $this->log('=== GET TRANSIT TIME START ===');
        
        $pickup_time = current_time('timestamp');
        $pickup_time_formatted = date('H:i', $pickup_time + 3600);
        $pickup_date_ms = $pickup_time * 1000;
        $pickup_date = '/Date(' . $pickup_date_ms . ')/';
        
        $payload = array(
            'pPinCodeFrom' => $pincode_from,
            'pPinCodeTo' => $pincode_to,
            'pProductCode' => $product_code,
            'pSubProductCode' => $sub_product_code,
            'pPickupTime' => $pickup_time_formatted,
            'pPudate' => $pickup_date,
            'profile' => array(
                'Api_type' => 'S',
                'LicenceKey' => $this->license_key,
                'LoginID' => $this->login_id
            )
        );

        $url = $this->get_api_url('in/transportation/transit/v1/GetDomesticTransitTimeForPinCodeandProduct');
        
        $this->log('API Request', array(
            'URL' => $url,
            'Payload' => json_encode($payload, JSON_PRETTY_PRINT)
        ));

        $response = wp_remote_post( $url, array(
            'headers' => $this->get_headers(),
            'body'    => json_encode( $payload ),
            'timeout' => 30
        ) );

        if ( is_wp_error( $response ) ) {
            $this->log('ERROR: WP Remote Request Failed', $response->get_error_message());
            return null;
        }
        
        $body = wp_remote_retrieve_body( $response );
        $json = json_decode( $body, true );
        
        $this->log('API Response', substr($body, 0, 500));
        
        if ( isset($json['GetDomesticTransitTimeForPinCodeandProductResult']['ExpectedDateDelivery']) ) {
            $edd = $json['GetDomesticTransitTimeForPinCodeandProductResult']['ExpectedDateDelivery'];
            $this->log('SUCCESS: Expected Delivery: ' . $edd);
            $this->log('=== GET TRANSIT TIME END ===');
            return $edd;
        }
        
        $this->log('ERROR: Could not fetch transit time');
        $this->log('=== GET TRANSIT TIME END ===');
        return null;
    }
}
