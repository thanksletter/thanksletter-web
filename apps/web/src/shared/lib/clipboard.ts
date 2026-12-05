type CopyField = HTMLInputElement | HTMLTextAreaElement;

function legacyCopy(text: string) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.top = '-1000px';
  area.style.opacity = '0';
  document.body.append(area);
  area.select();
  area.setSelectionRange(0, text.length);
  let copied: boolean;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  area.remove();
  return copied;
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return legacyCopy(text);
  }
}

export async function copyLink(
  link: string,
  field?: CopyField | null,
  { hideOnBlur = false }: { hideOnBlur?: boolean } = {},
) {
  const copied = await writeClipboard(link);
  if (!field) return copied;
  field.hidden = copied;
  if (!copied) {
    field.value = link;
    field.focus();
    field.setSelectionRange(0, link.length);
    if (hideOnBlur) {
      field.addEventListener(
        'blur',
        () => {
          field.hidden = true;
        },
        { once: true },
      );
    }
  }
  return copied;
}
