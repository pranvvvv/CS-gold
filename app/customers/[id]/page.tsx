import { CustomerProfile } from "@/components/customer-profile"

interface CustomerPageProps {
  params: Promise<{ id: string }>
}

export default async function CustomerPage({ params }: CustomerPageProps) {
  const { id } = await params

  return (
    <div className="h-full">
      <CustomerProfile customerId={id} />
    </div>
  )
}
