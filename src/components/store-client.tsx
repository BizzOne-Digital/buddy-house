"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  const activeCategory = useMemo(
    () => menu.categories.find((c) => c.id === activeCategoryId),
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

  const scrollToCategory = (id: string) => {
    setActiveCategoryId(id);
    sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-[#0c0c0c] text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0c0c0c]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <Image
              src={menu.restaurant.logo}
              alt={menu.restaurant.name}
              width={48}
              height={48}
              className="h-12 w-12 rounded-full bg-white object-contain p-1"
            />
            <div>
              <p className="text-sm font-semibold tracking-wide">
                {menu.restaurant.name}
              </p>
              <p className="text-xs text-white/60">{menu.restaurant.address}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="relative rounded-full bg-[#e10600] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-red-900/30 transition hover:bg-[#c00500]"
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

      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a0505] via-[#0c0c0c] to-[#1a1008]" />
        <div className="absolute -right-20 top-10 h-64 w-64 rounded-full bg-[#e10600]/20 blur-3xl" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-6 px-4 py-16 md:flex-row md:items-center md:py-24">
          <div className="max-w-xl flex-1">
            <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-[#ffb4b0]">
              Pickup · Fresh daily
            </p>
            <h1 className="text-4xl font-bold leading-tight md:text-5xl">
              Bold Chinese flavours.
              <span className="block text-[#ff6b66]">Order for pickup.</span>
            </h1>
            <p className="mt-4 text-lg text-white/70">
              Browse our full menu, add your favourites, and checkout in minutes —
              inspired by a premium online ordering experience.
            </p>
            <button
              type="button"
              onClick={() => scrollToCategory(menu.categories[0]?.id)}
              className="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#0c0c0c] transition hover:bg-white/90"
            >
              View menu
            </button>
          </div>
          <div className="relative mx-auto h-56 w-full max-w-sm md:mx-0 md:h-72 md:flex-1">
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-[#e10600]/40 to-amber-500/20 blur-2xl" />
            <Image
              src={menu.categories[0]?.items[0]?.image || menu.restaurant.logo}
              alt="Featured dish"
              width={600}
              height={400}
              className="relative h-full w-full rounded-3xl object-cover ring-1 ring-white/20"
            />
          </div>
        </div>
      </section>

      <section id="menu" className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Menu</h2>
            <p className="text-sm text-white/60">
              {menu.categories.length} categories ·{" "}
              {menu.categories.reduce((s, c) => s + c.items.length, 0)} items
            </p>
          </div>
        </div>

        <div className="sticky top-[73px] z-30 -mx-4 mb-8 overflow-x-auto border-b border-white/10 bg-[#0c0c0c]/95 px-4 pb-3 backdrop-blur">
          <div className="flex gap-2">
            {menu.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => scrollToCategory(cat.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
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

        {menu.categories.map((category) => (
          <div
            key={category.id}
            ref={(el) => {
              sectionRefs.current[category.id] = el;
            }}
            className="mb-12 scroll-mt-36"
            onMouseEnter={() => setActiveCategoryId(category.id)}
          >
            <h3 className="mb-4 text-xl font-semibold text-[#ff8a85]">
              {category.name}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {category.items.map((item) => (
                <ProductCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        ))}

        {activeCategory && activeCategory.items.length === 0 && (
          <p className="text-center text-white/60">No items in this category.</p>
        )}
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-sm text-white/50">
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
    <article className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:border-[#e10600]/40 hover:bg-white/[0.07]">
      <div className="relative aspect-[4/3] bg-black/40">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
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
        <h4 className="font-semibold leading-snug">{item.name}</h4>
        {item.description && (
          <p className="line-clamp-2 text-sm text-white/60">{item.description}</p>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="text-lg font-bold text-[#ffb4b0]">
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
            className="rounded-full bg-[#e10600] px-4 py-2 text-xs font-bold uppercase tracking-wide text-white hover:bg-[#c00500]"
          >
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
