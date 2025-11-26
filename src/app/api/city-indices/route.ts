import { NextResponse } from 'next/server';
import { mockCityIndices, mockCityIndexHistory, mockCityNews } from '@/lib/cityIndices';

export async function GET() {
  return NextResponse.json({
    indices: mockCityIndices,
    history: mockCityIndexHistory,
    news: mockCityNews,
  });
}
