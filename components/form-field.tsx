"use client";

import { CircleAlert, Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/**
 * 폼 입력 한 칸 (ui-guide patterns.md 6절)
 * - 레이블은 위에 항상, 형식 안내는 레이블 아래
 * - 입력을 마치고 나갈 때(blur) 검사, 고치는 순간 오류 사라짐
 * - 오류는 입력창 바로 아래, aria-describedby로 연결
 */
export function FormField({
  name,
  label,
  hint,
  type = "text",
  defaultValue,
  serverError,
  validate,
  autoComplete,
  maxLength,
}: {
  name: string;
  label: string;
  hint?: string;
  type?: "text" | "password";
  defaultValue?: string;
  serverError?: string;
  validate?: (value: string) => string | undefined;
  autoComplete?: string;
  maxLength?: number;
}) {
  const id = useId();
  const [touched, setTouched] = useState(false);
  const [clientError, setClientError] = useState<string | undefined>();
  const [show, setShow] = useState(false);
  const [dirtyAfterServer, setDirtyAfterServer] = useState(false);

  const error = clientError ?? (dirtyAfterServer ? undefined : serverError);
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;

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
      <div className="relative">
        <Input
          id={id}
          name={name}
          type={type === "password" && !show ? "password" : "text"}
          defaultValue={defaultValue}
          autoComplete={autoComplete}
          maxLength={maxLength}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(type === "password" && "pr-14")}
          onBlur={(e) => {
            setTouched(true);
            setClientError(validate?.(e.currentTarget.value));
          }}
          onChange={(e) => {
            setDirtyAfterServer(true);
            if (touched && clientError) setClientError(validate?.(e.currentTarget.value));
          }}
        />
        {type === "password" && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "비밀번호 숨기기" : "비밀번호 보기"}
            aria-pressed={show}
            className="absolute top-0 right-0 flex size-12 items-center justify-center rounded-r-lg text-muted-foreground hover:text-foreground"
          >
            {show ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="flex items-start gap-1.5 type-caption text-destructive">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

/** 폼 전체 오류·안내 (로그인 실패 등) */
export function FormMessage({ message, tone = "error" }: { message?: string; tone?: "error" | "success" }) {
  if (!message) return null;
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-md px-4 py-3 type-caption",
        tone === "error" ? "bg-danger-soft text-destructive" : "bg-brand-soft text-primary"
      )}
    >
      {message}
    </p>
  );
}

/** 제출 시 오류가 있으면 첫 오류 칸으로 포커스 */
export function focusFirstInvalid(form: HTMLFormElement | null) {
  requestAnimationFrame(() => form?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
}
