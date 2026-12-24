import { redirect } from "next/navigation";

export default function OrreryRedirectPage() {
  redirect("/sistema-solar?modo=orrery");
}
