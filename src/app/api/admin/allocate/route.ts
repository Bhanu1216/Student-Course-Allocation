import { NextResponse } from 'next/server';
import { runAllocationEngine } from '@/lib/allocationEngine';

export async function POST() {
  try {
    const result = await runAllocationEngine();
    return NextResponse.json({ success: true, ...result });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
