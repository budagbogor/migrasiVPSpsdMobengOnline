
import { VehicleData, ComplaintData, DiagnosisResult } from "@/types/masterDiagnosisTypes";

const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY || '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';
const AI_MODEL = import.meta.env.VITE_AI_MODEL || 'google/gemma-3-27b-it:free';
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Check API key on initialization
if (OPENROUTER_API_KEY) {
    console.log('✅ OpenRouter API key configured');
    console.log(`📋 Using model: ${AI_MODEL}`);
} else {
    console.warn('⚠️ VITE_OPENROUTER_API_KEY not found. Using mock data.');
}

/**
 * Build a comprehensive diagnostic prompt for the AI
 */
function buildDiagnosisPrompt(vehicle: VehicleData, complaint: ComplaintData): string {
    return `You are an expert automotive diagnostic technician with deep knowledge of vehicle systems, troubleshooting, and repair procedures. Analyze the following vehicle complaint and provide a comprehensive diagnostic report.

**VEHICLE INFORMATION:**
- Make: ${vehicle.make}
- Model: ${vehicle.model}
- Variant: ${vehicle.variant}
- Engine Type: ${vehicle.engineType}
- Transmission: ${vehicle.transmission}
- Mileage: ${vehicle.mileage} km
- Fuel Type: ${vehicle.fuelType}

**COMPLAINT DETAILS:**
- Description: ${complaint.description}
- When it occurs: ${complaint.whenOccurs}
- Engine Temperature: ${complaint.engineTemp}
- Driving Condition: ${complaint.drivingCondition}
- Environmental Load: ${complaint.environmentLoad}
- Frequency: ${complaint.frequency}
- Is Reproducible: ${complaint.isReproducible ? 'Yes' : 'No'}
- Check Engine Light: ${complaint.hasCheckEngine ? 'ON' : 'OFF'}
${complaint.dtcCode ? `- DTC Code: ${complaint.dtcCode}` : ''}
- Location: ${complaint.location}
${complaint.lastServiceItem ? `- Last Service: ${complaint.lastServiceItem}` : ''}

**REQUIRED OUTPUT FORMAT (JSON):**
Provide your analysis in the following JSON structure. Be specific, technical, and comprehensive. All text should be in Indonesian (Bahasa Indonesia).

{
  "mainAnalysis": "Detailed analysis of the problem (3-4 paragraphs in Indonesian, explaining the likely system affected, why these symptoms occur, and how the driving conditions relate to the issue)",
  "potentialCauses": [
    {
      "cause": "Specific component or system failure (in Indonesian)",
      "probability": 85,
      "description": "Detailed technical explanation of this cause, including how it manifests, typical failure patterns, and diagnostic indicators (in Indonesian)"
    }
    // Include 3-5 potential causes, ordered by probability
  ],
  "troubleshootingSteps": [
    {
      "step": "1. Step title (in Indonesian)",
      "action": "Detailed step-by-step instructions including tools needed, specifications, normal values, and what to look for (in Indonesian)"
    }
    // Include 5-7 comprehensive troubleshooting steps
  ],
  "requiredTools": [
    "Tool name and specifications (in Indonesian)"
    // List 4-6 essential tools
  ],
  "estimatedParts": [
    {
      "name": "Part name (in Indonesian)",
      "partNumber": "OEM or aftermarket part number",
      "estimatedPrice": "Rp XXX.XXX - XXX.XXX"
    }
    // Include 3-5 likely parts needed
  ],
  "estimatedLaborTime": "X-Y jam (including specific tasks)"
}

Ensure all probabilities are realistic (40-90%), all prices are in Indonesian Rupiah, and all technical explanations are accurate and detailed.

IMPORTANT: Return ONLY the JSON object, no markdown formatting, no code blocks, just pure JSON.`;
}

/**
 * Parse and validate AI API response
 */
function parseAIResponse(responseText: string): DiagnosisResult | null {
    try {
        // Remove markdown code blocks if present
        let cleanedText = responseText.trim();
        if (cleanedText.startsWith('```json')) {
            cleanedText = cleanedText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
        } else if (cleanedText.startsWith('```')) {
            cleanedText = cleanedText.replace(/```\n?/g, '');
        }

        // Try to fix common JSON errors from AI responses
        // Fix missing quotes before property names (e.g., name": -> "name":)
        cleanedText = cleanedText.replace(/\n\s+([a-zA-Z_][a-zA-Z0-9_]*)":/g, '\n      "$1":');

        const parsed = JSON.parse(cleanedText);

        // Validate required fields
        if (!parsed.mainAnalysis || !parsed.potentialCauses || !parsed.troubleshootingSteps) {
            console.error('Invalid response structure:', parsed);
            return null;
        }

        // Add technical links
        const result: DiagnosisResult = {
            ...parsed,
            technicalLinks: {
                serviceManual: `https://www.google.com/search?q=${encodeURIComponent('service manual PDF')}`,
                wiringDiagram: `https://www.google.com/search?q=${encodeURIComponent('electrical wiring diagram')}`,
                partSellers: "https://www.tokopedia.com/search?q=" + encodeURIComponent('spare parts original')
            }
        };

        return result;
    } catch (error) {
        console.error('Failed to parse AI response:', error);
        console.error('Response text:', responseText);
        return null;
    }
}

/**
 * Generate mock diagnosis as fallback
 */
function generateMockDiagnosis(vehicle: VehicleData, complaint: ComplaintData): DiagnosisResult {
    const desc = complaint.description.toLowerCase();
    const isBrebet = desc.includes('brebet') || desc.includes('tersendat');
    const isOverheat = complaint.engineTemp === 'Overheat' || desc.includes('panas');
    const isColdStart = complaint.engineTemp === 'Cold Start';
    const isAcceleration = complaint.drivingCondition === 'Akselerasi';
    const isNoisy = desc.includes('berisik') || desc.includes('bunyi');
    const isSmoke = desc.includes('asap');

    let mainCause = "Busi aus atau kotor";
    let mainProbability = 75;

    if (isOverheat) {
        mainCause = "Thermostat rusak atau radiator tersumbat";
        mainProbability = 85;
    } else if (isColdStart) {
        mainCause = "Baterai lemah atau starter bermasalah";
        mainProbability = 80;
    } else if (isAcceleration && isBrebet) {
        mainCause = "Busi aus atau injektor kotor";
        mainProbability = 75;
    } else if (isNoisy) {
        mainCause = "Bearing aus atau belt kendor";
        mainProbability = 70;
    } else if (isSmoke) {
        mainCause = "Seal valve aus atau piston ring aus";
        mainProbability = 80;
    }

    return {
        mainAnalysis: `Berdasarkan analisa terhadap ${vehicle.make} ${vehicle.model} dengan keluhan "${complaint.description}", sistem mengidentifikasi kemungkinan masalah pada ${mainCause}.`,
        potentialCauses: [
            {
                cause: mainCause,
                probability: mainProbability,
                description: "Analisis mendeteksi kemungkinan masalah pada komponen ini berdasarkan gejala yang dilaporkan."
            }
        ],
        troubleshootingSteps: [
            {
                step: "1. Pemeriksaan Visual",
                action: "Lakukan pemeriksaan visual pada komponen yang dicurigai."
            }
        ],
        requiredTools: ["Kunci pas set", "Multimeter digital", "OBD-II scanner"],
        estimatedParts: [
            {
                name: "Komponen pengganti",
                partNumber: "Sesuai spesifikasi kendaraan",
                estimatedPrice: "Rp 200.000 - 500.000"
            }
        ],
        estimatedLaborTime: "2-3 jam",
        technicalLinks: {
            serviceManual: `https://www.google.com/search?q=${encodeURIComponent(vehicle.make + ' ' + vehicle.model + ' service manual')}`,
            wiringDiagram: `https://www.google.com/search?q=${encodeURIComponent(vehicle.make + ' ' + vehicle.model + ' wiring diagram')}`,
            partSellers: "https://www.tokopedia.com/search?q=" + encodeURIComponent(`${vehicle.make} ${vehicle.model} spare parts`)
        }
    };
}

/**
 * Generate vehicle diagnosis using OpenRouter AI
 */
export async function generateDiagnosis(
    vehicle: VehicleData,
    complaint: ComplaintData,
    photoBase64?: string
): Promise<DiagnosisResult> {

    // Show loading delay for better UX
    await new Promise(resolve => setTimeout(resolve, 1500));

    // If API key is not configured, use mock data
    if (!OPENROUTER_API_KEY) {
        console.warn('⚠️ OpenRouter API not available, using mock diagnosis');
        return generateMockDiagnosis(vehicle, complaint);
    }

    try {
        const prompt = buildDiagnosisPrompt(vehicle, complaint);

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const messages: any[] = [
            {
                role: "user",
                content: photoBase64
                    ? [
                        { type: "text", text: prompt + "\n\n**PHOTO ANALYSIS:**\nA photo has been provided. Please analyze any visible issues, damage, or abnormalities in the image and incorporate this into your diagnosis." },
                        {
                            type: "image_url",
                            image_url: {
                                url: photoBase64.startsWith('data:') ? photoBase64 : `data:image/jpeg;base64,${photoBase64}`
                            }
                        }
                    ]
                    : prompt
            }
        ];

        console.log('🚀 Calling OpenRouter API...');

        const response = await fetch(OPENROUTER_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': window.location.origin,
                'X-Title': 'Mobeng AI Master Diagnosis'
            },
            body: JSON.stringify({
                model: AI_MODEL,
                messages: messages,
                temperature: 0.7,
                max_tokens: 4000
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ OpenRouter API error:', response.status, errorText);
            throw new Error(`API request failed: ${response.status}`);
        }

        const data = await response.json();

        // Validate response structure
        if (!data || !data.choices || !Array.isArray(data.choices) || data.choices.length === 0) {
            console.error('❌ Invalid API response structure:', data);
            throw new Error('Invalid response structure from API');
        }

        const text = data.choices[0]?.message?.content;

        if (!text) {
            console.error('❌ No content in API response:', data.choices[0]);
            throw new Error('No content in response');
        }

        console.log('✅ OpenRouter API response received');

        // Parse the response
        const diagnosis = parseAIResponse(text);

        if (diagnosis) {
            return diagnosis;
        } else {
            console.warn('⚠️ Failed to parse AI response, using mock diagnosis');
            return generateMockDiagnosis(vehicle, complaint);
        }

    } catch (error) {
        console.error('❌ OpenRouter API error:', error);
        console.warn('⚠️ Falling back to mock diagnosis');
        return generateMockDiagnosis(vehicle, complaint);
    }
}

/**
 * Transcribe audio to text (placeholder for future implementation)
 */
export async function transcribeAudio(audioBase64: string): Promise<string> {
    return "Fitur voice transcription sementara tidak tersedia. Silakan ketik keluhan secara manual.";
}
