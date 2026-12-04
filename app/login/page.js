import { Suspense } from "react";
import { LoginForm } from "./LoginForm";
import { Nieve } from "../components/Navidad";

export default function Login() {
  return (
    <>
      <Nieve />
      <Suspense>
        <LoginForm />
      </Suspense>
    </>
  );
}
