import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { useEffect } from "react";

export default function RequireAdmin({ children }) {
  // TEMPORARY BYPASS FOR UI DEV
  return <>{children}</>;
}