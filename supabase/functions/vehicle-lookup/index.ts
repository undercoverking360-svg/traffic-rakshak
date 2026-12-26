// Supabase Edge Function: vehicle-lookup
// Deploy to your Supabase project (`supabase functions deploy vehicle-lookup`)
// Set secret API keys in Supabase Dashboard -> Edge Functions -> Secrets:
//   VEHICLE_RC_API_URL, VEHICLE_CHALLAN_API_URL, VEHICLE_API_KEY

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { registrationNumber } = await req.json();
    const regNo = String(registrationNumber || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!regNo) {
      return new Response(JSON.stringify({ error: 'registrationNumber required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const rcUrl = Deno.env.get('VEHICLE_RC_API_URL');
    const challanUrl = Deno.env.get('VEHICLE_CHALLAN_API_URL');
    const apiKey = Deno.env.get('VEHICLE_API_KEY');

    if (!rcUrl || !apiKey) {
      return new Response(
        JSON.stringify({
          configured: false,
          message: 'Set VEHICLE_RC_API_URL and VEHICLE_API_KEY secrets in Supabase Edge Functions to enable live RC & Challan lookup.',
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    };

    const rcRes = await fetch(rcUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({ id_number: regNo, registrationNumber: regNo }),
    });
    const rcData = await rcRes.json();

    let challans = [];
    if (challanUrl) {
      const chRes = await fetch(challanUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({ rc_number: regNo, registrationNumber: regNo }),
      });
      const chJson = await chRes.json();
      challans = chJson?.data?.challan_details || chJson?.challans || [];
    }

    const d = rcData?.data || rcData;
    return new Response(
      JSON.stringify({
        configured: true,
        registrationNumber: regNo,
        registrationDate: d.registration_date || d.reg_date || '',
        purchaseDate: d.purchase_date || d.registration_date || '',
        makerModel: [d.maker_description, d.maker_model].filter(Boolean).join(' ') || d.model || '',
        exShowroomPrice: d.ex_showroom_price || d.price || '',
        fuelType: d.fuel_type || '',
        norms: d.norms_type || '',
        ownerSerial: d.owner_number || '',
        vehicleClass: d.vehicle_category || '',
        insuranceUpto: d.insurance_upto || '',
        pucUpto: d.pucc_upto || '',
        challans,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
