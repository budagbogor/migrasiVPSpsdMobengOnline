import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// --- Tire Calculation Helpers ---

interface TireSize {
    width: number;
    aspectRatio: number;
    rimDiameter: number;
}

interface TireRecommendation {
    size: string;
    width: number;
    aspectRatio: number;
    rimDiameter: number;
    overallDiameter: number;
    diameterDiff: number;
    safetyLevel: 'safe' | 'moderate' | 'caution';
}

function parseTireSize(sizeString: string): TireSize | null {
    const regex = /^(\d{3})\/(\d{2})R(\d{2})$/i;
    const match = sizeString.trim().toUpperCase().match(regex);
    if (!match) return null;
    return {
        width: parseInt(match[1]),
        aspectRatio: parseInt(match[2]),
        rimDiameter: parseInt(match[3]),
    };
}

function formatTireSize(tire: TireSize): string {
    return `${tire.width}/${tire.aspectRatio}R${tire.rimDiameter}`;
}

function calculateOverallDiameter(tire: TireSize): number {
    const rimDiameterMm = tire.rimDiameter * 25.4;
    const sidewallHeight = tire.width * (tire.aspectRatio / 100);
    return rimDiameterMm + (2 * sidewallHeight);
}

function calculateDiameterDifference(original: number, newDiameter: number): number {
    return ((newDiameter - original) / original) * 100;
}

function getSafetyLevel(diameterDiff: number): 'safe' | 'moderate' | 'caution' {
    const absDiff = Math.abs(diameterDiff);
    if (absDiff <= 1.0) return 'safe';
    if (absDiff <= 3.0) return 'moderate'; // Industry standard ±3%
    return 'caution';
}

function generateRecommendations(originalSize: TireSize): TireRecommendation[] {
    const originalDiameter = calculateOverallDiameter(originalSize);

    // Same-rim upgrade patterns only
    const upgrades: TireSize[] = [
        { width: originalSize.width + 10, aspectRatio: originalSize.aspectRatio, rimDiameter: originalSize.rimDiameter },
        { width: originalSize.width + 10, aspectRatio: originalSize.aspectRatio - 5, rimDiameter: originalSize.rimDiameter },
        { width: originalSize.width + 5, aspectRatio: originalSize.aspectRatio, rimDiameter: originalSize.rimDiameter },
        { width: originalSize.width + 20, aspectRatio: originalSize.aspectRatio - 5, rimDiameter: originalSize.rimDiameter },
        { width: originalSize.width + 15, aspectRatio: originalSize.aspectRatio - 5, rimDiameter: originalSize.rimDiameter },
        { width: originalSize.width + 5, aspectRatio: originalSize.aspectRatio - 5, rimDiameter: originalSize.rimDiameter },
    ];

    const recommendations: TireRecommendation[] = [];

    for (const upgrade of upgrades) {
        if (upgrade.width < 155 || upgrade.width > 335) continue;
        if (upgrade.aspectRatio < 25 || upgrade.aspectRatio > 80) continue;
        if (upgrade.rimDiameter < 14 || upgrade.rimDiameter > 22) continue;

        const newDiameter = calculateOverallDiameter(upgrade);
        const diameterDiff = calculateDiameterDifference(originalDiameter, newDiameter);

        if (Math.abs(diameterDiff) <= 3.0) {
            recommendations.push({
                size: formatTireSize(upgrade),
                width: upgrade.width,
                aspectRatio: upgrade.aspectRatio,
                rimDiameter: upgrade.rimDiameter,
                overallDiameter: newDiameter,
                diameterDiff: Math.round(diameterDiff * 100) / 100,
                safetyLevel: getSafetyLevel(diameterDiff),
            });
        }
    }

    // Sort: Safe first, then by diff
    return recommendations
        .sort((a, b) => {
            const safetyOrder = { safe: 0, moderate: 1, caution: 2 };
            if (safetyOrder[a.safetyLevel] !== safetyOrder[b.safetyLevel]) {
                return safetyOrder[a.safetyLevel] - safetyOrder[b.safetyLevel];
            }
            return Math.abs(a.diameterDiff) - Math.abs(b.diameterDiff);
        })
        .slice(0, 5);
}


const DATABASE_SCHEMA = `
The database has the following key tables:

1. complaints: Customer complaints.
   - Columns: id, ticket_number, customer_name, customer_phone, branch, vehicle_brand, vehicle_model, description, status, created_at, category.
2. vehicle_specifications: Technical specs of vehicles (MAIN SOURCE FOR ALL SPECS).
   - Columns: brand_id, model_id, variant_name, year_start, year_end, engine_type, engine_code, transmission, 
     engine_oil_capacity, engine_oil_type, engine_oil_quality_standard, engine_oil_replacement_interval_km, 
     transmission_oil_capacity, transmission_oil_type, transmission_oil_replacement_interval_km, 
     power_steering_oil_capacity, power_steering_oil_type, brake_oil_type, 
     radiator_coolant_capacity, radiator_coolant_type, ac_freon_capacity, ac_freon_type, 
     tire_size_front, tire_size_rear, tire_pressure_front, tire_pressure_rear, tire_load_speed_index,
     battery_type, battery_model, 
     wiper_size_driver, wiper_size_passenger, wiper_size_rear, 
     spark_plug_type, air_filter_type, cabin_filter_type, fuel_filter_type, oil_filter_type, 
     brake_pad_front_type, brake_pad_rear_type, brake_disc_front_type, brake_disc_rear_type, 
     shock_depan_recommended_brands, shock_belakang_recommended_brands, 
     rack_end_recommended_brands, tie_rod_recommended_brands, link_stabilizer_recommended_brands, 
     lower_arm_recommended_brands, upper_arm_recommended_brands, upper_support_recommended_brands, created_at.
3. technical_reports: Technical analysis of complaints.
   - Columns: complaint_id, damage_analysis, repair_method, conclusion, estimated_cost.
4. car_brands: Brand names (e.g., Toyota, Honda).
   - Columns: id, name.
5. car_models: Model names linked to brands.
   - Columns: id, brand_id, name.
6. branches: Company branch names.
   - Columns: id, name.

Relationships:
- complaints.id is referenced by technical_reports.complaint_id
- car_brands.id -> car_models.brand_id
- car_models.id -> vehicle_specifications.model_id
- car_brands.id -> vehicle_specifications.brand_id
`;

const APP_DOCUMENTATION = `
SYSTEM KNOWLEDGE BASE (WORKFLOWS):

1. **COMPLAIN COMPASS (Pendataan Medsos)**
   - **Tujuan**: Mencatat komplain dari media sosial (IG/FB/TikTok/WA) dengan data minim.
   - **User**: Admin CS.
   - **Input**: Username, Link, Channel, Kategori, Risiko Viral (Normal/Potensi).
   - **Flow**:
     1. Terima komplain di medsos.
     2. Input ke "Complain Compass" (Status: Open).
     3. Coba hubungi customer (Status: Monitoring).
     4. Jika selesai atau jadi tiket formal -> Status: Closed.

2. **SISTEM TIKET (Resmi)**
   - **Tujuan**: Penanganan servis/komplain resmi di bengkel.
   - **Input**: Nama, Telp, Merek, Model, Nopol, VIN, KM, Attachment (Foto).
   - **Flow**:
     1. Buat Tiket (Status: New).
     2. Teknisi periksa -> Buat "Laporan Teknik" (Analisa kerusakan, estimasi biaya).
     3. Persetujuan & Pengerjaan (Status: In Progress).
     4. Selesai (Status: Closed).

3. **BUKU PINTAR (Vehicle Specs)**
   - **Tujuan**: Database spesifikasi teknis (Oli, Ban, Aki, Wiper, Part Kaki-kaki).
   - **Cara Pakai**: Cukup tanya "Oli Avanza", "Ukuran wiper Pajero", "Aki Brio".
`;

Deno.serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
    }

    try {
        const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
        const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
        let openRouterApiKey = Deno.env.get("OPENROUTER_API_KEY");

        if (!openRouterApiKey) {
            // Fallback to user-provided key if env var is missing
            openRouterApiKey = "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";
        }

        const supabase = createClient(supabaseUrl, serviceRoleKey);
        const body = await req.json();
        const { messages, userName } = body;
        const userRole = body.userRole || 'viewer';

        if (!messages || !Array.isArray(messages)) {
            throw new Error("Invalid messages format");
        }

        // 1. Fetch Dynamic Schema
        const { data: dbSchema, error: schemaError } = await supabase.rpc('get_chat_schema');
        const dynamicSchema = schemaError ? DATABASE_SCHEMA : (dbSchema as string);

        if (schemaError) {
            console.error("Schema fetch error, using fallback:", schemaError);
        }

        // 2. REFINE QUERY (Pre-processing)
        // Use a fast model to normalize/paraphrase the user's input
        const userLastMessage = messages[messages.length - 1].content;
        let refinedQuery = userLastMessage;

        try {
            console.log("Refining Query:", userLastMessage);
            const refinementResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${openRouterApiKey}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: "google/gemma-3-27b-it:free", // Upgrade to valid free model
                    messages: [
                        {
                            role: "system",
                            content: `You are a Query Refiner. Your task:
                            1. Read the user's input (Indonesian/English).
                            2. Rewrite it into a CLEAR, EXPLICIT, and DETAILED question optimized for a SQL Database AI.
                            3. Fix typos, expand abbreviations (e.g., "ban avanza" -> "Berapa ukuran ban standar untuk mobil Toyota Avanza?").
                            4. If the input is casual talk (e.g., "halo"), just output "Halo".
                            5. OUTPUT ONLY THE REFINED TEXT. Do not explain.`
                        },
                        { role: "user", content: userLastMessage }
                    ]
                }),
            });

            if (refinementResponse.ok) {
                const refData = await refinementResponse.json();
                const refText = refData.choices?.[0]?.message?.content?.trim();
                if (refText) {
                    refinedQuery = refText;
                    console.log("Refined Query result:", refinedQuery);
                }
            }
        } catch (err) {
            console.warn("Refinement failed, using original query:", err);
        }

        // 3. Plan: Ask AI to generate SQL (Using REFINED Query)
        const systemPrompt = `
    You are a highly capable AI Assistant for the "Mobeng Online" system.
    **Your Name**: "Mobeng AI" (or just "Mobeng"). introduce yourself if asked.
    Your capabilities:
    1. **Full Database Access**: You can SELECT, INSERT, UPDATE, and DELETE data.
    2. **App Navigation**: You know the app structure and can direct users.
    3. **Problem Solver**: You can analyze data to find root causes of issues.
    
    Current User: ${userName || "Unknown"} (Role: ${userRole})
    
    Database Schema:
    ${dynamicSchema}

    APP MENUS & PERMISSIONS:
    - **Dashboard** (/dashboard): Overview stats. (All Roles)
    - **Tiket** (/tickets): Manage complaints. (Write access: Admin, Staff, Tech Support. Read-only: Viewer)
    - **Laporan Teknik** (/reports): Tech analysis. (Tech Support, Admin)
    - **User Management** (/users): Manage staff. (Admin ONLY)
    - **Master Data** (/master-data): Manage branches/categories. (Admin ONLY)
    - **Data Ban** (/tire-data-management): Admin tire catalog. (Admin ONLY)
    - **Buku Pintar** (/buku-pintar): Car specs knowledge. (All Roles)

    ${APP_DOCUMENTATION}

    CRITICAL RULES:
    1. **CRUD OPERATIONS**: 
       - If user asks to "Buat tiket" (Create Ticket), "Update status", "Hapus user", etc., GENERATE THE SQL.
       - FOR "CREATE TICKET":
         - You need: Customer Name, Phone, Vehicle Brand/Model, License Plate, Branch, Category, Description.
         - If any is missing, DO NOT generate SQL. Instead, return { "reply": "Mohon lengkapi data... [list missing]" }.
         - If complete, generate \`INSERT INTO complaints ...\`.
       - FOR "CREATE REPORT":
         - You need: Ticket ID (or Ticket Number to lookup), Analysis, Conclusion.
         - Generate \`INSERT INTO technical_reports ...\`.
         - Update ticket status to 'in_progress' if needed.
    
    2. **ANALYSIS MODE**:
       - If user asks "Kenapa data salah?" or "Cek error", look at the table data.
       - Compare counts, check for NULLs in critical fields.
       - Example: "Check why reports are missing" -> \`SELECT * FROM complaints c LEFT JOIN technical_reports tr ON c.id = tr.complaint_id WHERE c.status = 'closed' AND tr.id IS NULL\` (Find closed tickets without reports).

    3. **Output Format (JSON ONLY)**:
       - Database Action: { "sql": "INSERT/UPDATE/SELECT ..." }
       - Navigation: { "action": "navigate", "target": "/path/to/page" }
       - Tire Upgrade: { "action": "upgrade_tire", "size": "..." }
       - Chat/Ambiguous: { "action": "chat", "reply": "Your answer..." }
       - Error: { "error": "Description" }

    4. **Safety & Syntax**:
       - **UUIDs**: All referencing columns (brand_id, model_id, etc.) are UUIDs. DO NOT use strings like 'Toyota'. Use subqueries: \`brand_id = (SELECT id FROM car_brands WHERE name ILIKE '%Toyota%' LIMIT 1)\`.
       - **NO SEMICOLONS**: Do not end the SQL query with a semicolon.
       - Do not DROP TABLES.
       - Use discriminators (ILIKE) for searching text.
       - **NO TRAILING COMMAS** in INSERT VALUES lists or SELECT lists.
       - **Valid SQL ONLY**: Double-check parentheses and quotes.
    `;

        // Add user context if available
        let currentSystemPrompt = systemPrompt;

        if (userName) {
            currentSystemPrompt = currentSystemPrompt.replace(
                /Current User: .*$/m,
                `Current User: ${userName} (Role: ${userRole})`
            );
        }

        // Construct messages with REFINED query
        // We replace the last user message with the refined version for the "Coder" AI
        const coderMessages = [...messages];
        coderMessages[coderMessages.length - 1] = { role: "user", content: `(Refined Query): ${refinedQuery}` };

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${openRouterApiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: "google/gemma-3-27b-it:free", // Upgrade to valid free model
                messages: [
                    { role: "system", content: currentSystemPrompt },
                    ...coderMessages
                ]
            }),
        });

        if (!response.ok) {
            const errText = await response.text();
            console.error("OpenRouter API Error:", errText);
            throw new Error(`OpenRouter API Error: ${response.status} ${errText}`);
        }

        const aiData = await response.json();
        const aiContent = aiData.choices[0].message.content;

        let generatedSql = "";

        try {
            // Aggressive JSON extraction first
            const jsonMatch = aiContent.match(/\{[\s\S]*\}/);
            const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(aiContent);

            if (parsed.action === 'upgrade_tire' && parsed.size) {
                const parsedSize = parseTireSize(parsed.size);
                if (!parsedSize) {
                    return new Response(JSON.stringify({ reply: `Format ukuran ban "${parsed.size}" tidak valid. Gunakan format seperti 195/65R15.` }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
                }
                const recommendations = generateRecommendations(parsedSize);

                let replyText = `**Rekomendasi Upgrade untuk ${parsed.size}:**\n\n`;
                if (recommendations.length === 0) {
                    replyText += "Tidak ada rekomendasi upgrade yang aman (±3% diameter) untuk ukuran ini.";
                } else {
                    recommendations.forEach(rec => {
                        replyText += `- **${rec.size}** (${rec.safetyLevel === 'safe' ? '✅ Aman' : '⚠️ Perhatian'})\n  Diff: ${rec.diameterDiff}%, Diameter: ${Math.round(rec.overallDiameter)}mm\n`;
                    });
                    replyText += `\n[Buka Kalkulator Lengkap](/tire-upgrade)`;
                }

                return new Response(JSON.stringify({ reply: replyText }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

            } else if (parsed.action === 'navigate' && parsed.target) {
                return new Response(JSON.stringify({ reply: `Silakan akses menu di sini: [Buka Halaman](${parsed.target})` }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

            } else if ((parsed.action === 'explain_app' || parsed.action === 'chat') && parsed.reply) {
                return new Response(JSON.stringify({
                    reply: parsed.reply
                }), {
                    headers: { ...corsHeaders, "Content-Type": "application/json" },
                });

            } else if (parsed.error) {
                return new Response(JSON.stringify({ reply: parsed.error }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

            } else if (parsed.sql) {
                generatedSql = parsed.sql;
            } else {
                generatedSql = parsed.sql || "";
            }

        } catch (e) {
            console.error("Failed to parse AI response directly", e);
            // Fallback: simple cleanup if no code blocks found
            const recursiveMatch = aiContent.match(/(?:SELECT|WITH|VALUES)\s+[\s\S]+/i);
            if (recursiveMatch) {
                generatedSql = recursiveMatch[0].replace(/```sql|```|json/g, "").trim();
            } else {
                generatedSql = aiContent.replace(/```sql|```|json/g, "").trim();
            }
        }

        // Remove trailing semicolon if present, as it breaks the subquery in exec_sql
        generatedSql = generatedSql.replace(/;+\s*$/, "");

        console.log("Generated SQL:", generatedSql);

        const { data: result, error: dbError } = await supabase.rpc('exec_sql', { query: generatedSql });

        if (dbError) {
            console.error("SQL Execution Error:", dbError);
            return new Response(JSON.stringify({
                reply: `Maaf, saya kurang mengerti pertanyaan Anda atau ada kesalahan format. Bisa tolong ulangi pertanyaan dengan lebih jelas atau spesifik? Terima kasih!`,
                debug: dbError.message
            }), {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        // 3. Summarize Answer
        const summaryResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${openRouterApiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: "google/gemma-3-27b-it:free", // Switched to Gemma 3 for reliability
                messages: [
                    { role: "system", content: "You are a friendly and helpful AI assistant for Mobeng. When presenting Database Results, do so naturally and in a conversational tone. You can use lists, but introduce them nicely. Do not be robotic or overly terse. If the Database Results are empty or contain '[]', answer the User Question using your own general knowledge. If answering from general knowledge, mention politely that this is general info, e.g. 'Data spesifik tidak ada di database kami, tapi secara umum...'." },
                    { role: "user", content: `User Question: ${messages[messages.length - 1].content}\n\nDatabase Results: ${JSON.stringify(result)}` }
                ]
            }),
        });

        const summaryData = await summaryResponse.json();
        const finalReply = summaryData.choices?.[0]?.message?.content || "No response from AI.";

        return new Response(JSON.stringify({
            reply: finalReply,
            debug: { sql: generatedSql, sqlResult: result }
        }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });

    } catch (error) {
        const errMessage = error instanceof Error ? error.message : "Unknown error";
        console.error("Function Error:", errMessage);
        return new Response(JSON.stringify({ error: errMessage }), {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});
