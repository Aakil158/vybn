<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class BlueDart_Settings {

    public static function init() {
        add_filter( 'woocommerce_settings_tabs_array', array( __CLASS__, 'add_settings_tab' ), 50 );
        add_action( 'woocommerce_settings_tabs_bluedart', array( __CLASS__, 'settings_tab' ) );
        add_action( 'woocommerce_update_options_bluedart', array( __CLASS__, 'update_settings' ) );
    }

    public static function add_settings_tab( $settings_tabs ) {
        $settings_tabs['bluedart'] = __( 'BlueDart Shipping', 'bluedart-wc' );
        return $settings_tabs;
    }

    public static function settings_tab() {
        woocommerce_admin_fields( self::get_settings() );
    }

    public static function update_settings() {
        woocommerce_update_options( self::get_settings() );
    }

    public static function get_settings() {
        return array(
            'section_title' => array(
                'name'     => __( 'BlueDart API Configuration', 'bluedart-wc' ),
                'type'     => 'title',
                'desc'     => '',
                'id'       => 'bluedart_wc_section_title'
            ),
            'store_phone' => array(
            'name' => __( 'Store Phone Number', 'bluedart-wc' ),
            'type' => 'text',
            'desc' => __( 'Your store contact number for pickup (Required for pickup registration)', 'bluedart-wc' ),
            'id'   => 'bluedart_store_phone',
            'placeholder' => '9999999999'
        ),
            'login_id' => array(
                'name' => __( 'Login ID', 'bluedart-wc' ),
                'type' => 'text',
                'desc' => __( 'BlueDart Login ID (Synergy/Shipping)', 'bluedart-wc' ),
                'id'   => 'bluedart_login_id'
            ),
            'client_id' => array(
                'name' => __( 'Client ID', 'bluedart-wc' ),
                'type' => 'text',
                'desc' => __( 'API Client ID for JWT', 'bluedart-wc' ),
                'id'   => 'bluedart_client_id'
            ),
            'client_secret' => array(
                'name' => __( 'Client Secret', 'bluedart-wc' ),
                'type' => 'password',
                'desc' => __( 'API Client Secret for JWT', 'bluedart-wc' ),
                'id'   => 'bluedart_client_secret'
            ),
            'license_key' => array(
                'name' => __( 'License Key', 'bluedart-wc' ),
                'type' => 'password',
                'desc' => __( 'Shipping License Key', 'bluedart-wc' ),
                'id'   => 'bluedart_license_key'
            ),
            'tracking_license_key' => array(
                'name' => __( 'Tracking License Key', 'bluedart-wc' ),
                'type' => 'password',
                'desc' => __( 'Tracking License Key (if different)', 'bluedart-wc' ),
                'id'   => 'bluedart_tracking_license_key'
            ),
            'customer_code' => array(
                'name' => __( 'Customer Code', 'bluedart-wc' ),
                'type' => 'text',
                'desc' => __( 'Your BlueDart Customer Code', 'bluedart-wc' ),
                'id'   => 'bluedart_customer_code'
            ),
            'area_code' => array(
                'name' => __( 'Area Code', 'bluedart-wc' ),
                'type' => 'text',
                'desc' => __( 'Origin Area Code (e.g., MAA, DEL)', 'bluedart-wc' ),
                'id'   => 'bluedart_area_code'
            ),
            'product_code' => array(
                'name'    => __( 'Product Code', 'bluedart-wc' ),
                'type'    => 'text',
                'default' => 'A',
                'desc'    => __( 'Default: A (Apex) or D (Domestic)', 'bluedart-wc' ),
                'id'      => 'bluedart_product_code'
            ),
            'sub_product_code' => array(
                'name'    => __( 'Sub Product Code', 'bluedart-wc' ),
                'type'    => 'text',
                'default' => 'P',
                'desc'    => __( 'Default: P (Prepaid) or C (COD)', 'bluedart-wc' ),
                'id'      => 'bluedart_sub_product_code'
            ),
            'test_mode' => array(
                'name' => __( 'Test Mode', 'bluedart-wc' ),
                'type' => 'checkbox',
                'desc' => __( 'Enable Sandbox URL', 'bluedart-wc' ),
                'id'   => 'bluedart_test_mode'
            ),
            'debug_mode' => array(
    'name' => __( 'Debug Mode', 'bluedart-wc' ),
    'type' => 'checkbox',
    'desc' => __( 'Enable detailed logging in debug.log (wp-content/debug.log)', 'bluedart-wc' ),
    'id'   => 'bluedart_debug_mode'
),
            'section_end' => array(
                'type' => 'sectionend',
                'id'   => 'bluedart_wc_section_end'
            )
        );
    }
}
