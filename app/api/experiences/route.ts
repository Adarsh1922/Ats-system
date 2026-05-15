// app/api/experiences/route.ts
import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    
    const experiences = await db
      .collection('experiences')
      .find({ userId })
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ experiences });
  } catch (error) {
    console.error('Error fetching experiences:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    if (!body.userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    
    const experience = {
      ...body,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection('experiences').insertOne(experience);
    const newExperience = await db.collection('experiences').findOne({ _id: result.insertedId });

    return NextResponse.json({ experience: newExperience }, { status: 201 });
  } catch (error) {
    console.error('Error creating experience:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}






// This worked 
// // import { NextResponse } from 'next/server';


// import { NextResponse } from 'next/server';
// // export async function GET(request) {
// //   const { searchParams } = new URL(request.url);
// //   const userId = searchParams.get('userId');

// //   if (!userId) {
// //     return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
// //   }

// //   try {
// //     const response = await fetch(`${process.env.BACKEND_URL}/api/experiences?userId=${userId}`);
// //     const data = await response.json();
// //     return NextResponse.json(data);
// //   } catch (error) {
// //     console.error('Error fetching experiences:', error);
// //     return NextResponse.json({ error: 'Failed to fetch experiences' }, { status: 500 });
// //   }
// // }







// //Ye to ekdam initial wala tha -> which wasnt working at all

// export async function POST(request) {
//   try {
//     const body = await request.json();
    
//     // Log the received data
//     console.log('API route hit with body:', body);
    
//     // Ensure userId is present
//     if (!body.userId) {
//       return NextResponse.json(
//         { error: 'User ID is required' }, 
//         { status: 400 }
//       );
//     }
    
//     // Forward the request to your backend
//     const response = await fetch(`${process.env.BACKEND_URL}/api/experiences`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify(body),
//     });
    
//     const data = await response.json();
    
//     if (!response.ok) {
//       console.error('Backend error:', data);
//       return NextResponse.json(
//         { error: data.error || 'Failed to create experience' }, 
//         { status: response.status }
//       );
//     }
    
//     return NextResponse.json(data, { status: 201 });
//   } catch (error) {
//     console.error('Error processing request:', error);
//     return NextResponse.json(
//       { error: 'Internal server error' }, 
//       { status: 500 }
//     );
//   }
// }