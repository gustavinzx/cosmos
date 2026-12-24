import { redirect } from "next/navigation";

export default function ExplorarRedirectPage() {
  redirect("/sistema-solar?modo=orbital");
}
