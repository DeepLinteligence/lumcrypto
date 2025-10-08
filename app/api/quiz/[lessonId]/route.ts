import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(
  request: Request,
  { params }: { params: { lessonId: string } }
) {
  try {
    const { data: quiz, error: quizError } = await supabase
      .from("quizzes")
      .select("id, lesson_id, question, options, xp_reward")
      .eq("lesson_id", params.lessonId)
      .maybeSingle();

    if (quizError) {
      return NextResponse.json({ error: quizError.message }, { status: 500 });
    }

    if (!quiz) {
      return NextResponse.json({ quiz: null, attempt: null });
    }

    const authHeader = request.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json({ quiz, attempt: null });
    }

    const token = authHeader.replace("Bearer ", "");
    const {
      data: { user },
    } = await supabase.auth.getUser(token);

    if (!user) {
      return NextResponse.json({ quiz, attempt: null });
    }

    const { data: attempt } = await supabase
      .from("quiz_attempts")
      .select("correct, selected")
      .eq("user_id", user.id)
      .eq("quiz_id", quiz.id)
      .maybeSingle();

    return NextResponse.json({ quiz, attempt });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
