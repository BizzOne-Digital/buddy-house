"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import type { MenuData } from "@/types/menu";
import { useCart } from "@/context/cart-context";
import { formatCurrency } from "@/lib/orders";
import { CartDrawer } from "@/components/cart-drawer";

export function StoreClient({ menu }: { menu: MenuData }) {
  const [activeCategoryId, setActiveCategoryId] = useState(
    menu.categories[0]?.id ?? ""
  );
  const { itemCount, setIsOpen, clearCart } = useCart();
  const activeCategory = useMemo(
    () =>
      menu.categories.find((c) => c.id === activeCategoryId) ??
      menu.categories[0],
    [menu.categories, activeCategoryId]
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("order") === "success") {
      clearCart();
      const num = params.get("orderNumber");
      if (num) alert(`Thank you! Order #${num} is confirmed.`);
      window.history.replaceState({}, "", "/");
    }
  }, []);

  const selectCategory = (id: string) => {
    setActiveCategoryId(id);
    document.getElementById("menu-items")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden bg-[#0c0c0c] text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0c0c0c]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-4 sm:py-3">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <Image
              src={menu.restaurant.logo}
              alt={menu.restaurant.name}
              width={56}
              height={56}
              className="h-10 w-10 shrink-0 rounded-full object-contain ring-2 ring-white/15 sm:h-14 sm:w-14"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold tracking-wide sm:text-sm">
                {menu.restaurant.name}
              </p>
              <p className="hidden truncate text-xs text-white/60 sm:block">
                {menu.restaurant.address}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="relative shrink-0 rounded-full bg-[#e10600] px-3 py-2 text-xs font-semibold text-white shadow-lg shadow-red-900/30 transition hover:bg-[#c00500] sm:px-4 sm:text-sm"
          >
            Cart
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-xs font-bold text-[#e10600]">
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <section className="relative min-h-[420px] overflow-hidden border-b border-white/10 md:min-h-[520px]">
        <Image
          src="/hero.jpg"
          alt=""
          fill
          priority
          className="object-cover object-[center_right] md:object-right"
          sizes="100vw"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0c0c0c] via-[#0c0c0c]/85 to-[#0c0c0c]/25 md:via-[#0c0c0c]/70 md:to-transparent"
          aria-hidden
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0c]/80 via-transparent to-transparent md:hidden" aria-hidden />
        <div className="relative mx-auto flex min-h-[420px] w-full max-w-6xl items-center px-4 py-12 sm:py-14 md:min-h-[520px] md:py-20">
          <div className="w-full min-w-0 max-w-md md:max-w-xl">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.15em] text-[#ffb4b0] sm:text-sm sm:tracking-[0.2em]">
              Pickup · Fresh daily
            </p>
            <h1 className="text-balance text-3xl font-bold leading-tight drop-shadow-sm sm:text-4xl md:text-5xl lg:text-6xl">
              Bold Chinese flavours.
              <span className="block text-[#ff6b66]">Order for pickup.</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm text-white/85 sm:text-base md:text-lg">
              Spring rolls, dumplings, noodles &amp; more — order online for
              quick pickup at {menu.restaurant.address.trim()}.
            </p>
            <button
              type="button"
              onClick={() => selectCategory(menu.categories[0]?.id)}
              className="mt-8 inline-flex rounded-full bg-[#e10600] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-red-900/40 transition hover:bg-[#c00500]"
            >
              View menu
            </button>
          </div>
        </div>
      </section>

      <section id="menu" className="w-full overflow-hidden py-8 sm:py-10">
        <div className="mx-auto max-w-6xl px-3 sm:px-4">
          <div className="mb-6">
            <h2 className="text-xl font-bold sm:text-2xl">Menu</h2>
            <p className="text-sm text-white/60">
              {menu.categories.length} categories ·{" "}
              {menu.categories.reduce((s, c) => s + c.items.length, 0)} items
            </p>
          </div>
        </div>

        <div className="sticky top-[52px] z-30 border-b border-white/10 bg-[#0c0c0c]/95 backdrop-blur sm:top-[65px]">
          <div
            className="mx-auto max-w-6xl overflow-x-auto overscroll-x-contain px-3 pb-3 [-ms-overflow-style:none] [scrollbar-width:none] sm:px-4 [&::-webkit-scrollbar]:hidden"
          >
            <div className="flex w-max max-w-full gap-2 pr-2">
            {menu.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => selectCategory(cat.id)}
                className={`shrink-0 rounded-full px-3 py-2 text-xs font-medium transition sm:px-4 sm:text-sm ${
                  activeCategoryId === cat.id
                    ? "bg-[#e10600] text-white"
                    : "bg-white/10 text-white/80 hover:bg-white/15"
                }`}
              >
                {cat.name}
              </button>
            ))}
            </div>
          </div>
        </div>

        <div
          id="menu-items"
          className="mx-auto max-w-6xl scroll-mt-32 px-3 pt-6 sm:scroll-mt-36 sm:px-4 sm:pt-8"
        >
          <h3 className="mb-4 text-lg font-semibold break-words text-[#ff8a85] sm:text-xl">
            {activeCategory?.name}
          </h3>
          {activeCategory && activeCategory.items.length > 0 ? (
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {activeCategory.items.map((item) => (
                <ProductCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <p className="text-center text-white/60">No items in this category.</p>
          )}
        </div>
      </section>

      <section
        id="visit"
        className="w-full overflow-hidden border-t border-white/10 bg-gradient-to-b from-[#0c0c0c] to-[#141010]"
      >
        <div className="mx-auto max-w-6xl px-3 py-12 sm:px-4 sm:py-14 md:py-16">
          <h2 className="text-2xl font-bold">Visit us</h2>
          <p className="mt-1 text-sm text-white/60">
            Pickup orders · Call or find us on the map
          </p>

          <div className="mt-8 grid gap-8 md:grid-cols-3">
            <div className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[#ffb4b0]">
                Hours
              </h3>
              <ul className="mt-4 space-y-2 text-sm">
                {menu.restaurant.hours.map((row) => (
                  <li
                    key={row.day}
                    className="flex flex-col gap-1 border-b border-white/5 pb-2 last:border-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                  >
                    <span className="shrink-0 font-medium text-white/90">{row.day}</span>
                    <span className="min-w-0 break-words text-white/70 sm:text-right">
                      {row.hours}
                      {row.note && (
                        <span className="mt-0.5 block text-xs text-white/45 sm:mt-0 sm:inline sm:ml-2">
                          ({row.note})
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[#ffb4b0]">
                Contact
              </h3>
              <div className="mt-4 space-y-4 text-sm">
                <p>
                  <span className="block text-white/50">Phone</span>
                  <a
                    href={`tel:${menu.restaurant.phone}`}
                    className="text-lg font-semibold text-white hover:text-[#ff6b66]"
                  >
                    (604) 941-8777
                  </a>
                </p>
                <p>
                  <span className="block text-white/50">Address</span>
                  <span className="break-words text-white/85">
                    {menu.restaurant.address}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex min-w-0 flex-col rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[#ffb4b0]">
                Map
              </h3>
              <p className="mt-4 flex-1 text-sm text-white/70">
                Get directions to Buddy House on Google Maps.
              </p>
              <a
                href={menu.restaurant.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center justify-center rounded-full bg-[#e10600] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c00500]"
              >
                Open in Google Maps
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 px-3 py-8 text-center text-xs text-white/50 sm:text-sm">
        © {new Date().getFullYear()} {menu.restaurant.name}
      </footer>

      <CartDrawer />
    </div>
  );
}

function ProductCard({
  item,
}: {
  item: MenuData["categories"][0]["items"][0];
}) {
  const { addItem } = useCart();

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:border-[#e10600]/40 hover:bg-white/[0.07]">
      <div className="relative aspect-[4/3] bg-black/40">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            unoptimized={item.image.startsWith("http")}
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-white/30">
            No image
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h4 className="font-semibold leading-snug break-words">{item.name}</h4>
        {item.description && (
          <p className="line-clamp-2 text-sm text-white/60">{item.description}</p>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <span className="text-base font-bold text-[#ffb4b0] sm:text-lg">
            {formatCurrency(item.price)}
          </span>
          <button
            type="button"
            onClick={() =>
              addItem({
                productId: item.id,
                name: item.name,
                price: item.price,
                image: item.image,
              })
            }
            className="shrink-0 rounded-full bg-[#e10600] px-3 py-2 text-xs font-bold uppercase tracking-wide text-white hover:bg-[#c00500] sm:px-4"
          >
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
