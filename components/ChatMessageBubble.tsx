import { cn } from "@/utils/cn";
import type { Message } from "ai/react";
import Image from "next/image";
import Link from "next/link";

interface ProductData {
  Title: string;
  Image: Array<{ url: string; width: number; height: number }>;
  URL: string;
}

const ProductCard = ({ data }: { data: ProductData }) => {
  const { Title: title, Image: image, URL: url } = data;

  return (
    <div className="mt-2 rounded-xl overflow-hidden p-4 relative grid gap-2 bg-secondary text-secondary-foreground w-36 shrink-0">
      <h3 className="truncate">{title}</h3>
      <Image
        src={image[0].url}
        alt={title}
        width={image[0].width}
        height={image[0].height}
      />
      <Link href={url} target="_blank" className="inset-0 absolute"></Link>
    </div>
  );
};

export function ChatMessageBubble(props: {
  message: Message;
  aiEmoji?: string;
  sources: any[];
}) {
  return (
    <div
      className={cn(
        `rounded-[24px] mb-8 flex w-auto`,
        props.message.role === "user"
          ? "bg-secondary text-secondary-foreground px-4 py-2"
          : null,
        props.message.role === "user" ? "ml-auto" : "mr-auto",
      )}
    >
      {props.message.role !== "user" && (
        <div className="mr-4 border bg-secondary -mt-2 rounded-full w-10 h-10 flex-shrink-0 flex items-center justify-center">
          {props.aiEmoji}
        </div>
      )}

      <div className="whitespace-pre-wrap grid overflow-hidden shrink w-auto">
        <span>{props.message.content}</span>

        <div className="w-full overflow-x-auto ">
          <div className="flex gap-4 w-full">
            {props.sources && props.sources.length
              ? props.sources?.map((source, i) => (
                  <ProductCard
                    data={JSON.parse(source.pageContent)?.fields}
                    key={"source:" + i}
                  />
                ))
              : null}
          </div>
        </div>
      </div>
    </div>
  );
}
