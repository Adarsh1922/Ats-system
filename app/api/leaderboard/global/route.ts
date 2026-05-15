import { NextRequest, NextResponse } from 'next/server';
import { getGlobalLeaderboard } from '@/lib/interviewResultService';

// GET /api/leaderboard/global - Get global leaderboard
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get('page')) || 1;
    const limit = Number(searchParams.get('limit')) || 100;

    const result = await getGlobalLeaderboard(page, limit);

    // Add rank to each entry
    const skip = (page - 1) * limit;
    const leaderboard = result.results.map((entry, index) => ({
      ...entry,
      rank: skip + index + 1,
    }));

    return NextResponse.json({
      ...result,
      results: leaderboard,
    });
  } catch (error) {
    console.error('Error fetching global leaderboard:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
