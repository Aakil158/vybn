<?php
/**
 * Plugin Name: BlueDart WooCommerce Shipping
 * Plugin URI:  https://zingbizz.com
 * Description: Official BlueDart Shipping integration for WooCommerce. Generate Waybills, Register Pickups, and Track Shipments directly from your store. Made by ZingBizz.
 * Version:     1.0.0
 * Author:      ZingBizz
 * Author URI:  https://zingbizz.com
 * Text Domain: bluedart-wc
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

// Define Constants
define( 'BLUEDART_WC_VERSION', '1.0.0' );
define( 'BLUEDART_WC_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'BLUEDART_WC_PLUGIN_URL', plugin_dir_url( __FILE__ ) );

/**
 * Main BlueDart Plugin Class
 */
class BlueDart_WC_Shipping {

    /**
     * Instance of this class.
     *
     * @var object
     */
    protected static $instance = null;

    /**
     * Return an instance of this class.
     *
     * @return object A single instance of this class.
     */
    public static function get_instance() {
        if ( null === self::$instance ) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    /**
     * Constructor
     */
    private function __construct() {
        $this->includes();
        $this->init_hooks();
    }

    /**
     * Include required core files used in admin and on the frontend.
     */
    public function includes() {
        require_once BLUEDART_WC_PLUGIN_DIR . 'includes/class-bluedart-settings.php';
        require_once BLUEDART_WC_PLUGIN_DIR . 'includes/class-bluedart-api.php';
        require_once BLUEDART_WC_PLUGIN_DIR . 'includes/class-bluedart-orders.php';
        require_once BLUEDART_WC_PLUGIN_DIR . 'includes/class-bluedart-tracking.php';
    }

    /**
     * Hook into actions and filters.
     */
    private function init_hooks() {
        // Initialize Settings
        add_action( 'init', array( 'BlueDart_Settings', 'init' ) );
        
        // Initialize Order Meta Boxes and Actions
        add_action( 'admin_init', array( 'BlueDart_Orders', 'init' ) );
        
        // Initialize Tracking Logic
        add_action( 'init', array( 'BlueDart_Tracking', 'init' ) );
    }
    
    /**
     * Create database table for tracking cache
     */
    public static function activate() {
        global $wpdb;
        
        $table_name = $wpdb->prefix . 'bluedart_tracking_cache';
        $charset_collate = $wpdb->get_charset_collate();
        
        $sql = "CREATE TABLE IF NOT EXISTS $table_name (
            id bigint(20) NOT NULL AUTO_INCREMENT,
            order_id bigint(20) NOT NULL,
            awb varchar(50) NOT NULL,
            tracking_data longtext NOT NULL,
            created_at datetime DEFAULT CURRENT_TIMESTAMP,
            updated_at datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY  (id),
            KEY order_id (order_id),
            KEY awb (awb)
        ) $charset_collate;";
        
        require_once( ABSPATH . 'wp-admin/includes/upgrade.php' );
        dbDelta( $sql );
        
        // Store database version
        update_option( 'bluedart_wc_db_version', BLUEDART_WC_VERSION );
    }
}

// Initialize the plugin
add_action( 'plugins_loaded', array( 'BlueDart_WC_Shipping', 'get_instance' ) );

// Activation hook
register_activation_hook( __FILE__, array( 'BlueDart_WC_Shipping', 'activate' ) );
