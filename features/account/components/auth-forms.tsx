"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { FormField, FormMessage, focusFirstInvalid } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { login, signup } from "../actions";
import { nicknameSchema, passwordSchema } from "../schemas";

const check = (schema: { safeParse: (v: unknown) => { success: boolean; error?: { issues: { message: string }[] } } }) =>
  (v: string) => {
    const r = schema.safeParse(v);
    return r.success ? undefined : r.error?.issues[0]?.message;
  };

/** F-ACC-01 */
export function SignupForm() {
  const [state, action, pending] = useActionState(signup, undefined);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.fieldErrors) focusFirstInvalid(formRef.current);
  }, [state]);
  const fe = state?.fieldErrors ?? {};

  return (
    <form ref={formRef} action={action} noValidate className="flex flex-col gap-5">
      <FormMessage message={state?.message} />
      <FormField
        name="nickname"
        label="닉네임"
        hint="2~16자, 한글·영문·숫자"
        autoComplete="username"
        maxLength={16}
        defaultValue={state?.values?.nickname}
        serverError={fe.nickname}
        validate={check(nicknameSchema)}
      />
      <FormField
        name="password"
        label="비밀번호"
        hint="8자 이상"
        type="password"
        autoComplete="new-password"
        serverError={fe.password}
        validate={check(passwordSchema)}
      />
      <FormField
        name="passwordConfirm"
        label="비밀번호 확인"
        type="password"
        autoComplete="new-password"
        serverError={fe.passwordConfirm}
      />

      <p className="rounded-md bg-muted px-4 py-3 type-caption text-ink-2">
        이메일을 받지 않아서 <strong className="font-semibold text-foreground">비밀번호를 잊으면 찾을 수 없어요.</strong>{" "}
        비밀번호를 따로 기록해 두세요.
      </p>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 type-label">약관 동의</legend>
        <Agreement name="agreeTerms" error={fe.agreeTerms} href="/terms" label="이용약관에 동의해요" />
        <Agreement name="agreePrivacy" error={fe.agreePrivacy} href="/privacy" label="개인정보 처리방침에 동의해요" />
        <Agreement
          name="agreeAi"
          error={fe.agreeAi}
          href="/privacy#ai"
          label="답변과 에세이가 평가를 위해 Google Gemini로 전송되고, 무료 등급이라 Google이 서비스 개선에 활용하거나 사람이 검토할 수 있다는 점에 동의해요"
        />
      </fieldset>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "가입하는 중이에요" : "가입하기"}
      </Button>
      <p className="text-center type-caption text-muted-foreground">
        이미 계정이 있나요?{" "}
        <Link href="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
          로그인
        </Link>
      </p>
    </form>
  );
}

function Agreement({ name, label, href, error }: { name: string; label: string; href: string; error?: string }) {
  const id = `agree-${name}`;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-start gap-3">
        <Checkbox id={id} name={name} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} className="mt-0.5" />
        <label htmlFor={id} className="flex-1 type-caption text-ink-2">
          {label}
        </label>
        <Link href={href} target="_blank" className="shrink-0 py-0.5 type-caption font-semibold text-primary underline-offset-4 hover:underline">
          보기
        </Link>
      </div>
      {error && (
        <p id={`${id}-error`} className="pl-8 type-caption text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

/** F-ACC-02 */
export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.fieldErrors) focusFirstInvalid(formRef.current);
  }, [state]);
  const fe = state?.fieldErrors ?? {};

  return (
    <form ref={formRef} action={action} noValidate className="flex flex-col gap-5">
      <FormMessage message={state?.message} />
      <FormField name="nickname" label="닉네임" autoComplete="username" defaultValue={state?.values?.nickname} serverError={fe.nickname} />
      <FormField name="password" label="비밀번호" type="password" autoComplete="current-password" serverError={fe.password} />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "로그인하는 중이에요" : "로그인"}
      </Button>
      <p className="text-center type-caption text-muted-foreground">
        처음이신가요?{" "}
        <Link href="/signup" className="font-semibold text-primary underline-offset-4 hover:underline">
          가입하기
        </Link>
      </p>
    </form>
  );
}
