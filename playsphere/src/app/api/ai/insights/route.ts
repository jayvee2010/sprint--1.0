import { NextRequest, NextResponse } from "next/server";
import { dbQuery, mockDb } from "@/lib/db";
import { verifyToken } from "@/lib/auth";

function getUserId(req: NextRequest): string | null {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.split(" ")[1];
  const payload = verifyToken(token);
  return payload?.userId || null;
}

export async function POST(req: NextRequest) {
  try {
    const userId = getUserId(req) || "mock-user-id";
    const { action, input } = await req.json();

    if (!action) {
      return NextResponse.json({ error: "Action is required" }, { status: 400 });
    }

    let responseData = {};

    if (action === "player_insights") {
      responseData = {
        summary: "You are exhibiting excellent consistency in Football! Your win rate is strong at 62%, and your active minutes are up by 15% this week. Consider playing more weekend morning matches to optimize peak performance.",
        recommendations: [
          "Increase intensity of Tuesday cardio workouts to improve stamina for late-night Football games.",
          "Try scheduling a Badminton match with Rahul Sharma, your most frequent playing partner, to boost consistency.",
          "Greenfield Sports Arena has opened a new 6 PM slot this Wednesday. Book it now for 10% early bird points!",
        ],
        skillProgression: [
          { month: "Jan", level: 10 },
          { month: "Feb", level: 10.5 },
          { month: "Mar", level: 11 },
          { month: "Apr", level: 11.2 },
          { month: "May", level: 12 },
        ],
      };
    } else if (action === "rewrite_review") {
      const reviewText = input || "";
      const sentiments = ["POSITIVE", "NEUTRAL", "NEGATIVE"];
      const sentiment = reviewText.toLowerCase().includes("bad") || reviewText.toLowerCase().includes("poor")
        ? "NEGATIVE"
        : reviewText.toLowerCase().includes("great") || reviewText.toLowerCase().includes("awesome")
        ? "POSITIVE"
        : "NEUTRAL";

      let rewrittenText = "The venue met expectations with good court conditions, clean washrooms, and responsive staff.";
      if (sentiment === "POSITIVE") {
        rewrittenText = "Absolutely stellar experience at Greenfield! The turf quality is phenomenal, lighting is perfect for night play, and staff are incredibly supportive. Highly recommended!";
      } else if (sentiment === "NEGATIVE") {
        rewrittenText = "While the court size is decent, there are significant areas of improvement regarding washroom hygiene and parking availability. Staff response was slow.";
      }

      responseData = {
        original: reviewText,
        rewritten: rewrittenText,
        sentiment,
        satisfactionScore: sentiment === "POSITIVE" ? 95 : sentiment === "NEGATIVE" ? 40 : 70,
        improvements: sentiment === "NEGATIVE" ? ["Improve washroom cleanliness", "Expand parking slots"] : [],
      };
    } else if (action === "chat_assistant") {
      const prompt = (input || "").toLowerCase();
      let reply = "Hello! I am your PlaySphere AI Assistant. How can I help you build your sports identity or discover premium venues today?";

      if (prompt.includes("football") || prompt.includes("soccer")) {
        reply = "I see you are interested in Football! Pune Football Association has a highly active community forum with over 240 members. You can find weekend matches or book Court 1 at Greenfield Sports Arena which has premium artificial grass.";
      } else if (prompt.includes("booking") || prompt.includes("slot")) {
        reply = "To book a slot, go to our 'Discover' page, select your favorite venue, choose a date and court, pick an available slot, and click confirm! You'll earn 100 reward points instantly.";
      } else if (prompt.includes("reward") || prompt.includes("points")) {
        reply = "You earn points for daily logins, booking turfs, writing reviews, and syncing fitness activities like steps. You can redeem these points in the 'Rewards Shop' for discount coupons.";
      }

      responseData = { reply };
    }

    return NextResponse.json({ success: true, data: responseData });
  } catch (error: any) {
    console.error("AI Insights error:", error);
    return NextResponse.json({ error: error.message || "Failed to generate AI insights" }, { status: 500 });
  }
}
