import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(
  request: Request,
  { params }: { params: { lessonId: string } }
) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.replace("Bearer ", "");
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { selected } = await request.json();
    if (typeof selected !== "number") {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const { data: quiz, error: quizError } = await supabase
      .from("quizzes")
      .select("*")
      .eq("lesson_id", params.lessonId)
      .maybeSingle();

    if (quizError || !quiz) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    }

    const { data: existing } = await supabase
      .from("quiz_attempts")
      .select("*")
      .eq("user_id", user.id)
      .eq("quiz_id", quiz.id)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({
        already: true,
        correct: existing.correct,
        selected: existing.selected,
      });
    }

    const correct = selected === quiz.correct_index;

    const { error: attemptError } = await supabase
      .from("quiz_attempts")
      .insert({
        user_id: user.id,
        quiz_id: quiz.id,
        selected,
        correct,
      });

    if (attemptError) {
      return NextResponse.json(
        { error: attemptError.message },
        { status: 500 }
      );
    }

    if (correct) {
      const { data: userData } = await supabase
        .from("users")
        .select("xp")
        .eq("id", user.id)
        .single();

      if (userData) {
        await supabase
          .from("users")
          .update({ xp: userData.xp + quiz.xp_reward })
          .eq("id", user.id);
      }
    }

    return NextResponse.json({
      correct,
      selected,
      xpAwarded: correct ? quiz.xp_reward : 0,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
