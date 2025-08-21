import { redirect } from "next/navigation"

export default function HomePage() {
  // Direct redirect to POS without authentication
  redirect("/pos")
}
