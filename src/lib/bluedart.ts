
import { XMLParser } from 'fast-xml-parser';

const BLUEDART_API_URL = 'https://apigateway.bluedart.com';

interface BlueDartConfig {
  loginId: string;
  licenseKey: string;
  clientId: string;
  clientSecret: string;
  customerCode: string;
  areaCode: string;
  trackingLicenseKey: string;
  storePhone: string;
}

const config: BlueDartConfig = {
  loginId: process.env.BLUEDART_LOGIN_ID || '',
  licenseKey: process.env.BLUEDART_LICENSE_KEY || '',
  clientId: process.env.BLUEDART_CLIENT_ID || '',
  clientSecret: process.env.BLUEDART_CLIENT_SECRET || '',
  customerCode: process.env.BLUEDART_CUSTOMER_CODE || '',
  areaCode: process.env.BLUEDART_AREA_CODE || '',
  trackingLicenseKey: process.env.BLUEDART_TRACKING_LICENSE_KEY || process.env.BLUEDART_LICENSE_KEY || '',
  storePhone: process.env.BLUEDART_STORE_PHONE || '',
};

// ─── JWT Token ────────────────────────────────────────────────────────────────

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getJwtToken(): Promise<string> {
  // Use in-memory cache (45 min TTL)
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token;
  }

  if (!config.clientId || !config.clientSecret) {
    throw new Error('BlueDart Client ID or Secret not configured');
  }

  const url = `${BLUEDART_API_URL}/in/transportation/token/v1/login`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'ClientID': config.clientId,
      'clientSecret': config.clientSecret,
    },
  });

  if (!response.ok) {
    throw new Error(`JWT Token request failed: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();

  if (!data.JWTToken) {
    throw new Error('JWT Token not found in response');
  }

  cachedToken = {
    token: data.JWTToken,
    expiresAt: Date.now() + 45 * 60 * 1000, // 45 minutes
  };

  return data.JWTToken;
}

function getHeaders(token: string) {
  return {
    'Content-Type': 'application/json',
    'JWTToken': token,
  };
}

// ─── Store Settings ───────────────────────────────────────────────────────────

async function getStoreSettings() {
  const { createClient } = await import('@/utils/supabase/server');
  const supabase = await createClient();

  const { data: settings } = await supabase
    .from('settings')
    .select('key, value')
    .in('key', ['store_name', 'store_email', 'store_phone', 'store_address']);

  const settingsMap = settings?.reduce((acc, s) => {
    acc[s.key] = s.value;
    return acc;
  }, {} as Record<string, any>) || {};

  const address = settingsMap.store_address || {};

  return {
    name: settingsMap.store_name || 'VYBN Fashion',
    email: settingsMap.store_email || 'support@vybn.com',
    phone: config.storePhone || settingsMap.store_phone || '9999999999',
    addr1: (address.line1 || '').substring(0, 30),
    addr2: (address.line2 || '').substring(0, 30),
    addr3: (address.city || '').substring(0, 30),
    pincode: (address.pincode || '110001').substring(0, 6),
    state: address.state || '',
  };
}

// ─── Address Splitting ────────────────────────────────────────────────────────

function splitFullAddress(addr1: string, addr2: string = ''): [string, string, string] {
  let fullAddress = addr1.trim();
  if (addr2) {
    fullAddress += ', ' + addr2.trim();
  }

  if (!fullAddress) {
    return ['', '', ''];
  }

  const parts = fullAddress.split(',').map(s => s.trim());

  let line1 = '';
  let line2 = '';
  let line3 = '';

  for (const part of parts) {
    if (line1.length === 0) {
      line1 = part.substring(0, 30);
    } else if (line1.length + part.length + 2 <= 30) {
      line1 += ', ' + part;
    } else if (line2.length === 0) {
      line2 = part.substring(0, 30);
    } else if (line2.length + part.length + 2 <= 30) {
      line2 += ', ' + part;
    } else if (line3.length === 0) {
      line3 = part.substring(0, 30);
    } else if (line3.length + part.length + 2 <= 30) {
      line3 += ', ' + part;
    }
  }

  return [
    line1.substring(0, 30),
    line2.substring(0, 30),
    line3.substring(0, 30),
  ];
}

// ─── Check Serviceability ─────────────────────────────────────────────────────

export async function checkServiceability(pincode: string) {
  try {
    const token = await getJwtToken();
    const params = new URLSearchParams({
      pincode: pincode,
      lickey: config.licenseKey,
      loginid: config.loginId,
      area: config.areaCode.substring(0, 3)
    });

    const response = await fetch(`${BLUEDART_API_URL}/in/transportation/waybill/v1/CheckServiceability?${params.toString()}`, {
      method: 'GET',
      headers: { 'JWTToken': token }
    });

    if (!response.ok) {
      return { available: false, expected_delivery: null };
    }

    const data = await response.json();
    const isAvailable = data.GetServicesforPincodeResult?.Serviceability?.length > 0;

    const expectedDelivery = new Date();
    expectedDelivery.setDate(expectedDelivery.getDate() + 5);

    return {
      available: isAvailable,
      expected_delivery: isAvailable ? expectedDelivery.toLocaleDateString() : null
    };
  } catch (error) {
    console.error('Check Serviceability Error:', error);
    return { available: false, expected_delivery: null };
  }
}

// ─── Generate Waybill (AWB) ───────────────────────────────────────────────────

export async function generateAWB(order: any) {
  try {
    const token = await getJwtToken();
    const storeAddr = await getStoreSettings();

    // Validate store phone
    if (!storeAddr.phone || storeAddr.phone.length < 10) {
      throw new Error('Store phone number is required and must be at least 10 digits. Set BLUEDART_STORE_PHONE env variable.');
    }

    // Prepare items (matching PHP plugin exactly)
    const items = order.items.map((item: any) => ({
      ItemID: (item.product_name || '').substring(0, 15),
      ItemName: (item.product_name || '').substring(0, 30),
      ItemValue: Math.round((item.unit_price || 0) * 100) / 100,
      Itemquantity: item.quantity, // NOTE: lowercase 'q' — matches PHP exactly
      ProductDesc1: (item.product_name || '').substring(0, 30),
      SKUNumber: item.sku ? item.sku.substring(0, 20) : '',
      TotalValue: Math.round((item.line_total || 0) * 100) / 100,
      InvoiceNumber: (order.order_number || '').substring(0, 20),
      InvoiceDate: `/Date(${Date.now()})/`,
      CGSTAmount: 0.0,
      SGSTAmount: 0.0,
      IGSTAmount: 0.0,
      TaxableAmount: 0.0,
      cessAmount: 0.0,
    }));

    // Calculate total weight
    let totalWeight = order.items.reduce((acc: number, item: any) => {
      const weight = item.weight || 0.5;
      return acc + (weight * item.quantity);
    }, 0);
    if (totalWeight < 0.1) totalWeight = 0.5;

    // Resolve shipping address
    const resolvedAddress = order.shipping_address_snapshot || order.shipping_address;
    if (!resolvedAddress) {
      throw new Error('No shipping address available for this order.');
    }

    // Split addresses (matching PHP plugin's split_full_address)
    const [sAddr1, sAddr2, sAddr3] = splitFullAddress(
      resolvedAddress.address_line1 || '',
      resolvedAddress.address_line2 || ''
    );

    // Customer info
    const customerName = (order.customer_name || resolvedAddress.full_name || 'Customer').substring(0, 30);
    const customerPhone = (order.customer_phone || resolvedAddress.phone || '0000000000').substring(0, 15);
    const customerEmail = (order.customer_email || resolvedAddress.email || '').substring(0, 50);

    // Determine COD vs Prepaid
    const isCOD = order.payment_method === 'cod';

    // Calculate declared value (sum of item TotalValues, matching PHP)
    const declaredValue = items.reduce((sum: number, item: any) => sum + item.TotalValue, 0);

    // Pickup time
    const now = new Date();
    const pickupTime = now.getHours().toString().padStart(2, '0') + now.getMinutes().toString().padStart(2, '0');

    // Build payload — EXACTLY matching PHP plugin's generate_waybill()
    const payload = {
      Request: {
        Consignee: {
          ConsigneeName: customerName,
          ConsigneeAddress1: sAddr1,
          ConsigneeAddress2: sAddr2,
          ConsigneeAddress3: sAddr3,
          ConsigneeAddressType: '',
          ConsigneeAttention: '',
          ConsigneeEmailID: customerEmail || 'noreply@vybn.com',
          ConsigneeGSTNumber: '',
          ConsigneeLatitude: '',
          ConsigneeLongitude: '',
          ConsigneeMaskedContactNumber: '',
          ConsigneeMobile: customerPhone,
          ConsigneePincode: (resolvedAddress.pincode || '').substring(0, 6),
          ConsigneeTelephone: '',
        },
        Returnadds: {
          ManifestNumber: '',
          ReturnAddress1: storeAddr.addr1,
          ReturnAddress2: storeAddr.addr2,
          ReturnAddress3: storeAddr.addr3,
          ReturnContact: storeAddr.name.substring(0, 30),
          ReturnEmailID: storeAddr.email,
          ReturnLatitude: '',
          ReturnLongitude: '',
          ReturnMaskedContactNumber: '',
          ReturnMobile: storeAddr.phone.substring(0, 15),
          ReturnPincode: storeAddr.pincode.substring(0, 6),
          ReturnTelephone: '',
        },
        Services: {
          AWBNo: '',
          ActualWeight: String(Math.round(totalWeight * 100) / 100),
          Commodity: [] as any[],
          CreditReferenceNo: (order.order_number || '').substring(0, 20),
          DeclaredValue: declaredValue,
          Dimensions: [] as any[],
          ECCN: '',
          PDFOutputNotRequired: false,
          PackType: '',
          PickupDate: `/Date(${Date.now()})/`,
          PickupTime: pickupTime,
          PieceCount: String(items.length),
          ProductCode: 'A',
          ProductType: 1,
          RegisterPickup: false,
          SpecialInstruction: (order.delivery_notes || '').substring(0, 50),
          CollectableAmount: isCOD ? order.total_amount : 0,
          SubProductCode: isCOD ? 'C' : 'P',
          OTPBasedDelivery: 0,
          OTPCode: '',
          itemdtl: items,
          noOfDCGiven: 0,
        },
        Shipper: {
          CustomerAddress1: storeAddr.addr1,
          CustomerAddress2: storeAddr.addr2,
          CustomerAddress3: storeAddr.addr3,
          CustomerCode: config.customerCode.substring(0, 6),
          CustomerEmailID: storeAddr.email,
          CustomerGSTNumber: '',
          CustomerLatitude: '',
          CustomerLongitude: '',
          CustomerMaskedContactNumber: '',
          CustomerMobile: storeAddr.phone.substring(0, 15),
          CustomerName: storeAddr.name.substring(0, 30),
          CustomerPincode: storeAddr.pincode.substring(0, 6),
          CustomerTelephone: '',
          IsToPayCustomer: false,
          OriginArea: config.areaCode.substring(0, 3),
          Sender: storeAddr.name.substring(0, 30),
          VendorCode: config.customerCode.substring(0, 6),
        },
      },
      Profile: {
        Api_type: 'S',
        LicenceKey: config.licenseKey,
        LoginID: config.loginId,
        Version: '1.3',
      },
    };

    console.log('[BlueDart] GenerateWayBill Request Payload:', JSON.stringify(payload, null, 2));

    const response = await fetch(`${BLUEDART_API_URL}/in/transportation/waybill/v1/GenerateWayBill`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    console.log('[BlueDart] GenerateWayBill Response:', JSON.stringify(result, null, 2));

    // Handle 400 error-response shape
    if (result['error-response']) {
      const errInfo = result['error-response'][0];
      const errMsg = errInfo?.Status?.[0]?.StatusInformation || 'Unknown BlueDart API Error';
      throw new Error(`BlueDart API Error: ${errMsg}`);
    }

    // Handle missing result
    if (!result.GenerateWayBillResult) {
      throw new Error('Invalid response from BlueDart: ' + JSON.stringify(result).substring(0, 500));
    }

    // Handle API-level errors
    if (result.GenerateWayBillResult.IsError) {
      const statusInfo = result.GenerateWayBillResult.Status?.[0]?.StatusInformation || 'Unknown BlueDart Error';
      throw new Error(`BlueDart Error: ${statusInfo}`);
    }

    const awbNo = result.GenerateWayBillResult.AWBNo;
    const awbPrintContent = result.GenerateWayBillResult.AWBPrintContent;

    console.log(`[BlueDart] SUCCESS: AWB Generated: ${awbNo}`);

    return {
      awb: awbNo,
      labelPdf: awbPrintContent || null, // byte array from BlueDart
    };

  } catch (error) {
    console.error('[BlueDart] Generate AWB Error:', error);
    throw error;
  }
}

// ─── Register Pickup ──────────────────────────────────────────────────────────

export async function registerPickup(order: any, awb: string) {
  try {
    const token = await getJwtToken();
    const storeAddr = await getStoreSettings();

    const pickupTime = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hours from now
    const pickupDateMs = pickupTime.getTime();

    // Calculate total weight
    let totalWeight = 0;
    for (const item of (order.items || [])) {
      const weight = item.weight || 0.5;
      totalWeight += weight * item.quantity;
    }
    if (totalWeight < 0.1) totalWeight = 0.5;

    const itemCount = (order.items || []).reduce((sum: number, item: any) => sum + item.quantity, 0) || 1;

    // Matching PHP plugin's register_pickup() exactly
    const payload = {
      request: {
        AWBNo: [awb],
        AreaCode: config.areaCode.substring(0, 3),
        CISDDN: false,
        ContactPersonName: storeAddr.name.substring(0, 30),
        CustomerAddress1: storeAddr.addr1,
        CustomerAddress2: storeAddr.addr2,
        CustomerAddress3: storeAddr.addr3,
        CustomerCode: config.customerCode.substring(0, 6),
        CustomerName: storeAddr.name.substring(0, 30),
        CustomerPincode: storeAddr.pincode.substring(0, 6),
        CustomerTelephoneNumber: storeAddr.phone.substring(0, 15),
        DoxNDox: '1',
        EmailID: storeAddr.email,
        IsForcePickup: false,
        IsReversePickup: false,
        MobileTelNo: storeAddr.phone.substring(0, 15),
        NumberofPieces: itemCount,
        OfficeCloseTime: '18:00',
        PackType: '',
        ProductCode: 'A',
        ReferenceNo: (order.order_number || '').substring(0, 20),
        Remarks: '',
        RouteCode: '',
        ShipmentPickupDate: `/Date(${pickupDateMs})/`,
        ShipmentPickupTime: pickupTime.getHours().toString().padStart(2, '0') + ':' + pickupTime.getMinutes().toString().padStart(2, '0'),
        SubProducts: ['E-Tailing'],
        VolumeWeight: Math.round(totalWeight * 100) / 100,
        WeightofShipment: Math.round(totalWeight * 100) / 100,
        isToPayShipper: false,
      },
      profile: {
        Api_type: 'S',
        LicenceKey: config.licenseKey,
        LoginID: config.loginId,
      },
    };

    console.log('[BlueDart] RegisterPickup Request:', JSON.stringify(payload, null, 2));

    const response = await fetch(`${BLUEDART_API_URL}/in/transportation/pickup/v1/RegisterPickup`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    console.log('[BlueDart] RegisterPickup Response:', JSON.stringify(result, null, 2));

    if (result.RegisterPickupResult?.TokenNumber) {
      console.log(`[BlueDart] SUCCESS: Pickup Registered, Token: ${result.RegisterPickupResult.TokenNumber}`);
      return result.RegisterPickupResult.TokenNumber;
    }

    if (result.RegisterPickupResult?.IsError) {
      const statusInfo = result.RegisterPickupResult.Status?.[0]?.StatusInformation || 'Unknown Error';
      throw new Error(`BlueDart Pickup Error: ${statusInfo}`);
    }

    throw new Error('Failed to register pickup: ' + JSON.stringify(result).substring(0, 300));
  } catch (error) {
    console.error('[BlueDart] Register Pickup Error:', error);
    throw error;
  }
}

// ─── Cancel Waybill ───────────────────────────────────────────────────────────

export async function cancelWaybill(awb: string) {
  try {
    const token = await getJwtToken();
    const payload = {
      Request: { AWBNo: awb },
      Profile: {
        Api_type: 'S',
        LicenceKey: config.licenseKey,
        LoginID: config.loginId,
      },
    };

    console.log('[BlueDart] CancelWaybill Request:', JSON.stringify(payload, null, 2));

    const response = await fetch(`${BLUEDART_API_URL}/in/transportation/waybill/v1/CancelWaybill`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Cancel Waybill Failed: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    console.log('[BlueDart] CancelWaybill Response:', JSON.stringify(result, null, 2));

    return true;
  } catch (error) {
    console.error('[BlueDart] Cancel Waybill Error:', error);
    throw error;
  }
}

// ─── Cancel Pickup ────────────────────────────────────────────────────────────

export async function cancelPickup(pickupToken: string) {
  try {
    const jwt = await getJwtToken();
    const payload = {
      request: {
        PickupRegistrationDate: `/Date(${Date.now()})/`,
        Remarks: 'Cancelled by User',
        TokenNumber: pickupToken,
      },
      profile: {
        Api_type: 'S',
        LicenceKey: config.licenseKey,
        LoginID: config.loginId,
      },
    };

    console.log('[BlueDart] CancelPickup Request:', JSON.stringify(payload, null, 2));

    const response = await fetch(`${BLUEDART_API_URL}/in/transportation/cancel-pickup/v1`, {
      method: 'POST',
      headers: getHeaders(jwt),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Cancel Pickup Failed: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    console.log('[BlueDart] CancelPickup Response:', JSON.stringify(result, null, 2));

    return true;
  } catch (error) {
    console.error('[BlueDart] Cancel Pickup Error:', error);
    throw error;
  }
}

// ─── Get Transit Time (Expected Delivery Date) ───────────────────────────────

export async function getTransitTime(
  pincodeFrom: string,
  pincodeTo: string,
  productCode: string = 'A',
  subProductCode: string = 'P',
  weight: number = 0.5
): Promise<string | null> {
  try {
    const token = await getJwtToken();

    const pickupTime = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now
    const pickupTimeFormatted = pickupTime.getHours().toString().padStart(2, '0') + ':' + pickupTime.getMinutes().toString().padStart(2, '0');

    const payload = {
      pPinCodeFrom: pincodeFrom.substring(0, 6),
      pPinCodeTo: pincodeTo.substring(0, 6),
      pProductCode: productCode,
      pSubProductCode: subProductCode,
      pPickupTime: pickupTimeFormatted,
      pPudate: `/Date(${Date.now()})/`,
      profile: {
        Api_type: 'S',
        LicenceKey: config.licenseKey,
        LoginID: config.loginId,
      },
    };

    console.log('[BlueDart] GetTransitTime Request:', JSON.stringify(payload, null, 2));

    const response = await fetch(`${BLUEDART_API_URL}/in/transportation/transit/v1/GetDomesticTransitTimeForPinCodeandProduct`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error('[BlueDart] GetTransitTime HTTP Error:', response.status);
      return null;
    }

    const result = await response.json();
    console.log('[BlueDart] GetTransitTime Response:', JSON.stringify(result, null, 2));

    const edd = result.GetDomesticTransitTimeForPinCodeandProductResult?.ExpectedDateDelivery;
    if (edd) {
      console.log(`[BlueDart] Expected Delivery Date: ${edd}`);
      return edd;
    }

    return null;
  } catch (error) {
    console.error('[BlueDart] GetTransitTime Error:', error);
    return null;
  }
}

// ─── Tracking ─────────────────────────────────────────────────────────────────

export interface TrackingData {
  awb: string;
  ref_no: string;
  service: string;
  status: string;
  status_type: string;
  origin: string;
  origin_code: string;
  destination: string;
  destination_code: string;
  product_type: string;
  sender: string;
  recipient: string;
  weight: string;
  pickup_date: string;
  pickup_time: string;
  expected_delivery: string;
  status_date: string;
  status_time: string;
  received_by: string;
  timeline: TrackingScan[];
}

export interface TrackingScan {
  scan: string;
  code: string;
  type: string;
  date: string;
  time: string;
  location: string;
  location_code: string;
}

export async function getTracking(awb: string): Promise<TrackingData> {
  const jwt = await getJwtToken();

  // Build URL matching PHP plugin exactly
  const params = new URLSearchParams({
    handler: 'tnt',
    loginid: config.loginId,
    awb: 'awb',
    numbers: awb,
    format: 'xml',
    lickey: config.trackingLicenseKey || config.licenseKey,
    scan: '1',
    action: 'custawbquery',
    verno: '1.3',
  });

  const url = `${BLUEDART_API_URL}/in/transportation/tracking/v1/shipment?${params.toString()}`;
  console.log('[BlueDart] Tracking Request URL:', url);

  const response = await fetch(url, {
    headers: {
      'Accept': 'text/plain',
      'JWTToken': jwt,
    },
  });

  if (!response.ok) {
    throw new Error(`Tracking Request Failed: ${response.status} ${response.statusText}`);
  }

  const xmlText = await response.text();
  console.log('[BlueDart] Tracking XML Response (first 500 chars):', xmlText.substring(0, 500));

  return parseTrackingXml(xmlText);
}

function parseTrackingXml(xmlString: string): TrackingData {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
  });

  let parsed: any;
  try {
    parsed = parser.parse(xmlString);
  } catch (e) {
    throw new Error('Failed to parse tracking XML response');
  }

  // Navigate to shipment data
  const shipment = parsed?.Shipment || parsed?.ShipmentData?.Shipment;

  if (!shipment) {
    throw new Error('No shipment data found in tracking response');
  }

  // Build structured tracking data (matching PHP plugin's parse_tracking_xml)
  const data: TrackingData = {
    awb: String(shipment['@_WaybillNo'] || shipment.WaybillNo || ''),
    ref_no: String(shipment['@_RefNo'] || shipment.RefNo || ''),
    service: String(shipment.Service || ''),
    status: String(shipment.Status || 'Unknown'),
    status_type: String(shipment.StatusType || ''),
    origin: String(shipment.Origin || ''),
    origin_code: String(shipment.OriginAreaCode || ''),
    destination: String(shipment.Destination || ''),
    destination_code: String(shipment.DestinationAreaCode || ''),
    product_type: String(shipment.ProductType || ''),
    sender: String(shipment.SenderName || ''),
    recipient: String(shipment.ToAttention || ''),
    weight: String(shipment.Weight || ''),
    pickup_date: String(shipment.PickUpDate || ''),
    pickup_time: String(shipment.PickUpTime || ''),
    expected_delivery: String(shipment.ExpectedDeliveryDate || ''),
    status_date: String(shipment.StatusDate || ''),
    status_time: String(shipment.StatusTime || ''),
    received_by: String(shipment.ReceivedBy || ''),
    timeline: [],
  };

  // Parse timeline scans
  const scans = shipment.Scans?.ScanDetail;
  if (scans) {
    const scanArray = Array.isArray(scans) ? scans : [scans];
    data.timeline = scanArray.map((scan: any) => ({
      scan: String(scan.Scan || ''),
      code: String(scan.ScanCode || ''),
      type: String(scan.ScanType || ''),
      date: String(scan.ScanDate || ''),
      time: String(scan.ScanTime || ''),
      location: String(scan.ScannedLocation || ''),
      location_code: String(scan.ScannedLocationCode || ''),
    }));
  }

  return data;
}

// ─── Store Label PDF to Supabase Storage ──────────────────────────────────────

export async function storeLabelPdf(awb: string, labelData: any): Promise<string | null> {
  try {
    const { createClient } = await import('@/utils/supabase/server');
    const supabase = await createClient();

    let binary: Uint8Array;

    if (Array.isArray(labelData)) {
      // BlueDart returns byte array
      binary = new Uint8Array(labelData);
    } else if (typeof labelData === 'string') {
      // Base64 string
      const binaryStr = atob(labelData);
      binary = new Uint8Array(binaryStr.length);
      for (let i = 0; i < binaryStr.length; i++) {
        binary[i] = binaryStr.charCodeAt(i);
      }
    } else {
      console.error('[BlueDart] Unknown label data type:', typeof labelData);
      return null;
    }

    const filePath = `bluedart-labels/label-${awb}.pdf`;

    const { data, error } = await supabase.storage
      .from('invoices') // reuse invoices bucket
      .upload(filePath, binary, {
        contentType: 'application/pdf',
        upsert: true,
      });

    if (error) {
      console.error('[BlueDart] Failed to upload label PDF:', error);
      return null;
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('invoices')
      .getPublicUrl(filePath);

    console.log(`[BlueDart] Label PDF stored: ${urlData.publicUrl}`);
    return urlData.publicUrl;

  } catch (error) {
    console.error('[BlueDart] StoreLabelPdf Error:', error);
    return null;
  }
}
