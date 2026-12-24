import Image from "next/image";
import { WhatsAppIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ORDER_PAGE_PATH, siteConfig } from "@/data/site";
import { formatPrice } from "@/lib/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
}

const imageFrameClasses = "relative block aspect-[4/3] shrink-0";

function buildQuoteUrl(productName: string): string {
  const message = `¡Hola Loro's Coffee! Quisiera cotizar: ${productName}.`;
  return buildWhatsAppUrl(siteConfig.whatsapp.international, message);
}

export function ProductCard({ product }: ProductCardProps) {
  const quoteUrl = buildQuoteUrl(product.name);
  const isBuildable = product.category === "crepas";
  const image = (
    <Image
      src={product.image.src}
      alt={product.image.alt}
      fill
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
      className="object-cover"
    />
  );

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-card border border-cream-dark bg-white transition duration-200 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(62,20,10,0.12)]">
      {isBuildable ? (
        <div className={imageFrameClasses}>{image}</div>
      ) : (
        <a
          href={quoteUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Cotizar ${product.name} por WhatsApp`}
          tabIndex={-1}
          className={imageFrameClasses}
        >
          {image}
        </a>
      )}
      <div className="flex flex-1 flex-col gap-3 px-5 pb-5 pt-[18px]">
        <div className="flex flex-col gap-1">
          <h3 className="text-xl text-brown">{product.name}</h3>
          {product.price !== undefined && (
            <span className="text-sm font-bold text-red">{formatPrice(product.price)}</span>
          )}
        </div>
        <p className="text-sm text-muted">{product.description}</p>
        {isBuildable ? (
          <ButtonLink href={ORDER_PAGE_PATH} className="mt-auto w-full min-h-11 py-2 text-sm">
            Arma tu crepa
          </ButtonLink>
        ) : (
          <ButtonLink href={quoteUrl} external className="mt-auto w-full min-h-11 py-2 text-sm">
            <WhatsAppIcon size={18} />
            Cotizar por WhatsApp
          </ButtonLink>
        )}
      </div>
    </article>
  );
}
