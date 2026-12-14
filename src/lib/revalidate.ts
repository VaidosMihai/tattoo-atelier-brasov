import { revalidatePath } from "next/cache";

export function revalidatePublicSite() {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/despre-mine");
  revalidatePath("/portofoliu");
  revalidatePath("/portofoliu/[slug]", "page");
  revalidatePath("/preturi");
  revalidatePath("/aftercare");
  revalidatePath("/programare");
  revalidatePath("/contact");
}
