export type LoadedFile = { status: number; contentType?: string; bytes: Uint8Array; expected?: Uint8Array };

export function parseSrcSet(srcset: string): string[];
export function collectImageUrls(html: string): string[];
export function collectAssetUrls(html: string): string[];
export function expectedImageType(url: string): string | undefined;
export function detectImageType(bytes: Uint8Array): string | undefined;
export function assetProblem(response: LoadedFile): string | undefined;
export function imageProblem(response: LoadedFile & { url: string }): string | undefined;
export function checkPageImages(options: {
  pages: { path: string; html: string }[];
  siteUrl: string;
  include?: (url: string) => boolean;
  variants?: string[];
  load: (url: string, variant: string) => Promise<LoadedFile>;
}): Promise<{ checked: number; problems: { url: string; problem: string; pages: string[] }[] }>;
