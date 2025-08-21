import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import pool from '../../../config/neon';

export async function POST(req: NextRequest) {
    const { input, patientId } = await req.json();

    if (!patientId) {
        return NextResponse.json({ error: "patientId is required" }, { status: 400 });
    }

    const ai = new GoogleGenAI({
        apiKey: "AIzaSyAx9Oju3MhkG1IMxsEo-K6yQKU7Gpv6XQg",
    });

    const model = 'gemini-2.5-flash-lite';
    const prompt = {
        role: 'user',
        parts: [
            {
                text: `Instructions: Convert the following free-text clinical note into valid FHIR JSON resources (Observation for vitals/anthropometry, FamilyMemberHistory for family history or any other data type like lab, radiology). 
Return an array of resources.
input text: ${input}
output_format: FHIR R4 compliant JSON`,
            },
        ],
    };

    const response = await ai.models.generateContent({
        model,
        contents: [prompt],
    });

    let result =
        response.text ||
        response.candidates?.[0]?.content?.parts?.[0]?.text ||
        "";

    // Clean markdown fences if Gemini wraps the JSON
    if (result.startsWith("```json")) {
        result = result.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    } else if (result.startsWith("```")) {
        result = result.replace(/^```\s*/i, "").replace(/```$/i, "").trim();
    }

    let resources = [];
    try {
        resources = JSON.parse(result);
    } catch (e) {
        try {
            resources = [JSON.parse(result)];
        } catch {
            return NextResponse.json(
                { error: "Invalid FHIR JSON returned from Gemini", raw: result },
                { status: 400 }
            );
        }
    }

    // Ensure every resource has the correct subject.reference
    resources = resources.map((r: any) => ({
        ...r,
        subject: { reference: `Patient/${patientId}` },
    }));

    // Insert each resource into Neon
    for (const resource of resources) {
        try {
            // Insert into fhir_resources
            await pool.query(
                `INSERT INTO fhir_resources (
                    id, resource_type, patient_id, code_system, code, code_display, effective, resource
                ) VALUES (
                    $1, $2, $3, $4, $5, $6, $7, $8
                ) ON CONFLICT (id) DO NOTHING`,
                [
                    resource.id || crypto.randomUUID(),
                    resource.resourceType || null,
                    patientId,
                    resource.code?.coding?.[0]?.system || null,
                    resource.code?.coding?.[0]?.code || null,
                    resource.code?.coding?.[0]?.display || null,
                    resource.effectiveDateTime || resource.effectivePeriod?.start || null,
                    resource,
                ]
            );

            // Upsert into patient_latest_resources
            await pool.query(
                `INSERT INTO patient_latest_resources (
                     id, patient_id, resource_type, code_system, code, code_display, effective, resource
                ) VALUES (
                    $1, $2, $3, $4, $5, $6, $7, $8
                ) ON CONFLICT ( patient_id, resource_type, code)
                DO UPDATE SET
                    code_system = EXCLUDED.code_system,
                    code_display = EXCLUDED.code_display,
                    effective = EXCLUDED.effective,
                    resource = EXCLUDED.resource;`,
                [
                    resource.id || crypto.randomUUID(),
                    patientId,
                    resource.resourceType || null,
                    resource.code?.coding?.[0]?.system || null,
                    resource.code?.coding?.[0]?.code || null,
                    resource.code?.coding?.[0]?.display || null,
                    resource.effectiveDateTime || resource.effectivePeriod?.start || null,
                    resource,
                ]
            );
        } catch (err) {
            console.error("DB insert error:", err);
        }
    }

    return NextResponse.json({ resources, message: "Resources processed successfully" });
}
