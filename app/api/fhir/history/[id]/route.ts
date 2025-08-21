import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../../config/neon';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
    const patientId = params.id;

    if (!patientId) {
        return NextResponse.json({ error: 'Missing patient_id' }, { status: 400 });
    }

    try {
        const result = await pool.query(
            'SELECT * FROM fhir_resources WHERE patient_id = $1 ORDER BY created_at DESC',
            [patientId]
        );

        return NextResponse.json({
            resources: result.rows,
            count: result.rows.length
        });
    } catch (err) {
        console.error('DB error:', err);
        return NextResponse.json({
            error: 'Database error',
            details: String(err)
        }, { status: 500 });
    }
}
