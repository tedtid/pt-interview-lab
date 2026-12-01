"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { FormMessage, focusFirstInvalid } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { saveEssay } from "../actions";

/** F-ES-01 에세이 등록·수정: 문항, 답변 두 칸 (레이블 위, 글자 수) */
export function EssayForm({ essayId, initial }: { essayId: string | null; initial?: { question: string; answer: string } }) {
  const [state, action, pending] = useActionState(saveEssay.bind(null, essayId), undefined);
  const formRef = useRef<HTMLFormElement>(null);
  const [answerLen, setAnswerLen] = useState(initial?.answer.length ?? 0);
  useEffect(() => {
    if (state?.fieldErrors) focusFirstInvalid(formRef.current);
  }, [state]);
  const fe = state?.fieldErrors ?? {};

  return (
    <form ref={formRef} action={action} noValidate className="flex flex-col gap-5">
      <FormMessage message={state?.message} />
      <Field id="question" label="문항" error={fe.question}>
        <Textarea
          id="question"
          name="question"
          rows={3}
          maxLength={500}
          defaultValue={state?.values?.question ?? initial?.question}
          aria-invalid={fe.question ? true : undefined}
          aria-describedby={fe.question ? "question-error" : undefined}
          className="resize-y rounded-md bg-card p-4 type-input md:type-input"
        />
      </Field>
      <Field id="answer" label="답변" hint="실명, 연락처, 학교명 같은 개인정보는 빼고 써 주세요." error={fe.answer}>
        <Textarea
          id="answer"
          name="answer"
          rows={12}
          maxLength={3000}
          defaultValue={state?.values?.answer ?? initial?.answer}
          onChange={(e) => setAnswerLen(e.target.value.length)}
          aria-invalid={fe.answer ? true : undefined}
          aria-describedby={["answer-hint", fe.answer ? "answer-error" : ""].filter(Boolean).join(" ")}
          className="resize-y rounded-md bg-card p-4 type-input md:type-input"
        />
        <span className="self-end type-number type-micro text-muted-foreground">{answerLen.toLocaleString()} / 3,000</span>
      </Field>
      <Button type="submit" size="lg" disabled={pending} className="sm:self-start">
        {pending ? "저장하는 중이에요" : "저장하기"}
      </Button>
    </form>
  );
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="type-label">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="-mt-1 type-micro text-muted-foreground">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="type-caption text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
