import { ChatWindow } from "@/components/ChatWindow";
import { GuideInfoBox } from "@/components/guide/GuideInfoBox";

type SearchParams = Promise<{ [key: string]: string }>;

export default async function AgentsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const InfoCard = <GuideInfoBox>{""}</GuideInfoBox>;
  return (
    <ChatWindow
      endpoint={`api/chat/retrieval?${new URLSearchParams(await searchParams).toString()}`}
      emptyStateComponent={InfoCard}
      showIngestForm={false}
      placeholder={
        'I\'ve got a nose for finding the right fashion items! Ask, "Find me a swim suit for my sicilian summer holidays"'
      }
      emoji="🛍️"
    />
  );
}
