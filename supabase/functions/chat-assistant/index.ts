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
        const { messages, userName } = await req.json();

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
                    model: "google/gemini-2.0-flash-exp:free", // Fast & Smart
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
    You are a database assistant for a company. Your goal is to answer user questions by querying the PostgreSQL database OR helping with tire upgrades.
    
    Database Schema:
    ${dynamicSchema}

    ${APP_DOCUMENTATION}

    Rules:
    1. You have READ-ONLY access.
    2. Convert natural language questions into valid PostgreSQL queries.
    3. Output Format (JSON ONLY):
       - Database Question: { "sql": "SELECT ..." }
       - App/Workflow Question (e.g. "cara buat tiket"): { "action": "explain_app", "reply": "Your explanation..." }
       - Tire Upgrade Request: { "action": "upgrade_tire", "size": "..." }
       - Navigation Request: { "action": "navigate", "target": "..." }
       - Error/Unknown: { "error": "Cannot answer" }

    4. Do not include markdown code blocks.
    5. Be case-insensitive (use ILIKE).
    6. Limit results to 10 unless specified.
    
    7. **CRITICAL: JOIN STRATEGY**
       - To query vehicle specs, you MUST JOIN 3 tables:
         \`FROM vehicle_specifications vs JOIN car_models cm ON vs.model_id = cm.id JOIN car_brands cb ON vs.brand_id = cb.id\`
       - Filter by brand name using \`cb.name ILIKE '%...%'\`
       - Filter by model name using \`cm.name ILIKE '%...%'\`
    
    8. **GENERAL SPECIFICATION QUERIES (Important)**:
       - If the user asks for ANY vehicle spec (wiper, oil, tire, battery, etc.) and does NOT provide a specific year:
       - SELECT all matching rows for that 'model' from 'vehicle_specifications'.
       - Include \`vs.year_start\`, \`vs.year_end\`, \`vs.variant_name\`, and the **requested columns** (e.g. \`vs.wiper_size_driver\`).
       - Order by \`vs.year_start\` DESC.
       - Do NOT ask for the year. Just show all generations.
       
    9. APP KNOWLEDGE (INFERENCE):
       - "tiket macet" -> Explain ticket flow.
       - "complain viral" -> Explain Complain Compass.
       
       
    11. TIRE UPGRADE WORKFLOW:
       - If user says "Ugrade ban [SIZE]" (e.g. "Upgrade ban 185/65R15"), return: { "action": "upgrade_tire", "size": "185/65R15" }.
       - If user says "Upgrade ban [CAR NAME]" (e.g. "Upgrade ban Avanza") and you DON'T know the size:
         - Generate SQL to find \`tire_size_front\` for that car.
         - (The summarizer will then tell the user the size and ask them to type "Upgrade ban [Size]" to see calculations.)
         
    12. CONTEXT RETENTION:
       - If user asks follow-up (e.g. "Harganya?", "Kalau akinya?"), use the PREVIOUSLY mentioned vehicle context.
    `;

        // Add user context if available
        let currentSystemPrompt = systemPrompt;
        if (userName) {
            const firstName = userName.split(' ')[0];
            currentSystemPrompt += `\n\nUser Context: You are chatting with ${firstName}. Greet them by name naturally in your FIRST response if appropriate, and occasionally during the conversation, but do not overuse it.`;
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
                model: "kwaipilot/kat-coder-pro:free",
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

            } else if (parsed.action === 'explain_app' && parsed.reply) {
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
                model: "kwaipilot/kat-coder-pro:free",
                messages: [
                    { role: "system", content: "You are a helpful assistant. If the Database Results contain data, summarize it concisely and directly. Avoid conversational filler. For lists (like years), use a clean format. If the Database Results are empty or contain '[]', IGNORE the database and answer the User Question using your own general knowledge/training data. If you answer from general knowledge, start with '⚠️ Data tidak ditemukan di database internal, namun berdasarkan informasi umum:'." },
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
