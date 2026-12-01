"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { FormField, FormMessage, focusFirstInvalid } from "@/components/form-field";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { changePassword, deleteAccount, logout } from "../actions";
import { passwordSchema } from "../schemas";

/** F-ACC-04 */
export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePassword, undefined);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.fieldErrors) focusFirstInvalid(formRef.current);
    if (state?.ok) {
      toast.success(state.message);
      formRef.current?.reset();
    }
  }, [state]);
  const fe = state?.fieldErrors ?? {};

  return (
    <form ref={formRef} action={action} noValidate className="flex flex-col gap-5">
      <FormField name="currentPassword" label="현재 비밀번호" type="password" autoComplete="current-password" serverError={fe.currentPassword} />
      <FormField
        name="newPassword"
        label="새 비밀번호"
        hint="8자 이상"
        type="password"
        autoComplete="new-password"
        serverError={fe.newPassword}
        validate={(v) => passwordSchema.safeParse(v).error?.issues[0]?.message}
      />
      <FormField name="newPasswordConfirm" label="새 비밀번호 확인" type="password" autoComplete="new-password" serverError={fe.newPasswordConfirm} />
      <Button type="submit" variant="outline" disabled={pending} className="self-start">
        {pending ? "바꾸는 중이에요" : "비밀번호 바꾸기"}
      </Button>
    </form>
  );
}

/** F-ACC-03 */
export function LogoutButton() {
  return (
    <form action={logout}>
      <Button type="submit" variant="outline">
        로그아웃
      </Button>
    </form>
  );
}

/** F-ACC-05: 무엇이 지워지는지 보여 주고 비밀번호 재입력 */
export function DeleteAccountDialog() {
  const [state, action, pending] = useActionState(deleteAccount, undefined);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.fieldErrors) focusFirstInvalid(formRef.current);
  }, [state]);

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" className="self-start text-destructive hover:text-destructive">
          회원 탈퇴
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="max-w-md sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>탈퇴할까요?</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="flex flex-col gap-2 text-left type-caption text-ink-2">
              <p>아래 정보가 모두 지워지고 되돌릴 수 없어요.</p>
              <ul className="list-disc pl-5">
                <li>연습 기록 (답변, 평가, 대화)</li>
                <li>등록한 에세이</li>
                <li>키워드 메모와 학습 체크</li>
                <li>내가 만든 지문</li>
              </ul>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <form ref={formRef} action={action} noValidate className="flex flex-col gap-4">
          <FormMessage message={state?.message} />
          <FormField name="password" label="비밀번호 확인" type="password" autoComplete="current-password" serverError={state?.fieldErrors?.password} />
          <AlertDialogFooter>
            <AlertDialogCancel>계속 이용하기</AlertDialogCancel>
            <Button type="submit" className="bg-destructive text-white hover:bg-destructive/90" disabled={pending}>
              {pending ? "탈퇴하는 중이에요" : "탈퇴하기"}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
