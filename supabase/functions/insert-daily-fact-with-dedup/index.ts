import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.46.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface InsertFactRequest {
  content: string;
  subcategory: string;
  source_url?: string;
  date?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

    if (!supabaseUrl || !supabaseServiceRoleKey) {
      throw new Error("Missing Supabase environment variables");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

    const body: InsertFactRequest = await req.json();
    const { content, subcategory, source_url, date } = body;

    if (!content || !subcategory) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: content, subcategory" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Check if fact already exists (case-insensitive trim)
    const { data: existingFact, error: checkError } = await supabase
      .from("facts")
      .select("id, date")
      .eq("content", content.trim())
      .maybeSingle();

    if (checkError) {
      console.error("Error checking for duplicates:", checkError);
      return new Response(
        JSON.stringify({
          error: "Failed to check for duplicate facts",
          details: checkError.message,
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (existingFact) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Duplicate fact already exists",
          existingId: existingFact.id,
          existingDate: existingFact.date,
          duplicateFound: true,
        }),
        {
          status: 409,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Insert new fact if no duplicate found
    const { data: newFact, error: insertError } = await supabase
      .from("facts")
      .insert({
        content: content.trim(),
        subcategory: subcategory.toLowerCase(),
        source_url: source_url || null,
        date: date || new Date().toISOString().split("T")[0],
      })
      .select()
      .single();

    if (insertError) {
      console.error("Error inserting fact:", insertError);
      return new Response(
        JSON.stringify({
          error: "Failed to insert fact",
          details: insertError.message,
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Fact inserted successfully",
        fact: newFact,
        duplicateFound: false,
      }),
      {
        status: 201,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
