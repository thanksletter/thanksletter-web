import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { ToastProvider } from '@thanksletter/ui/toast';
import { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearDraft, readDraft, saveDraft } from '@/entities/letter';
import { saveUser } from '@/entities/user';
import { useReplyLetter } from '@/features/reply-letter';
import { useStartWriting, useWriteTo } from '@/features/start-writing';
import { routes } from '@/shared/config/routes';
import { DraftsPage } from '@/views/drafts';
import { WritePage } from '@/views/write';

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));

vi.mock('next/navigation', () => ({
  useRouter: () => router,
  usePathname: () => location.pathname,
  useSearchParams: () => new URLSearchParams(location.search),
}));
vi.mock('@/shared/api/api-client', () => ({
  http: {
    get: () => ({ json: () => Promise.resolve({ code: 200, message: '', data: [] }) }),
  },
}));

const writing = {
  draftId: 'old-draft',
  recipient: { name: '민서', uid: '3' },
  body: '쓰던 편지',
  sign: '서명',
  photos: [],
};
const replyTarget = { name: '도윤', uid: '8' };

const bodyField = () => screen.findByLabelText(/고마웠나요/);
const choose = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const question = () => screen.queryByRole('dialog', { name: '쓰던 편지가 있어요' });

const startNew = () => renderHook(() => useStartWriting()).result.current();
const reply = () => renderHook(() => useReplyLetter()).result.current(replyTarget);
const writeToFriend = () => renderHook(() => useWriteTo()).result.current(replyTarget);

function openWritePage() {
  history.replaceState(null, '', routes.write);
  return render(
    <StrictMode>
      <QueryClientProvider client={new QueryClient()}>
        <ToastProvider>
          <WritePage />
        </ToastProvider>
      </QueryClientProvider>
    </StrictMode>,
  );
}

describe('쓰던 편지가 남아 있을 때의 새 편지 작성', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    history.replaceState(null, '', routes.home);
    saveUser('작성자', 1);
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function close() {
      this.open = false;
    };
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it.each([
    ['편지 작성', startNew],
    ['답장', reply],
    ['친구에게 편지 쓰기', writeToFriend],
  ])('%s 버튼을 누르면 쓰던 편지를 유지하고 이어 쓸지 묻는다', (_name, start) => {
    saveDraft(writing);

    start();
    openWritePage();

    expect(question()).toHaveTextContent('삭제');
    expect(readDraft()).toMatchObject(writing);
  });

  it('이어 쓰기를 선택하면 답장 대상이 달라도 원래 받는 사람을 유지한다', async () => {
    saveDraft(writing);
    reply();
    openWritePage();

    choose('이어 쓰기');

    expect(await bodyField()).toHaveValue(writing.body);
    expect(screen.getByLabelText('민서에게 어떤 점이 고마웠나요?')).toBeInTheDocument();
    expect(readDraft()).toMatchObject(writing);
  });

  it('새로 쓰기를 선택하면 쓰던 편지를 삭제하고 답장 대상에게 새로 쓴다', async () => {
    saveDraft(writing);
    reply();
    openWritePage();

    choose('새로 쓰기');

    expect(await bodyField()).toHaveValue('');
    expect(screen.getByLabelText('도윤에게 어떤 점이 고마웠나요?')).toBeInTheDocument();
    expect(readDraft()).toMatchObject({ recipient: replyTarget, body: '' });
    expect(readDraft()?.draftId).toBeUndefined();
  });

  it('선택하지 않고 닫으면 쓰던 편지를 유지하고 홈으로 이동한다', () => {
    saveDraft(writing);
    reply();
    openWritePage();

    fireEvent(question() as HTMLElement, new Event('close'));

    expect(readDraft()).toMatchObject(writing);
    expect(router.replace).toHaveBeenCalledWith(routes.home);
  });

  it('빈 임시 저장 목록에서 편지 쓰기를 눌러도 이어 쓸지 묻는다', async () => {
    saveDraft(writing);
    const drafts = render(
      <QueryClientProvider client={new QueryClient()}>
        <ToastProvider>
          <DraftsPage />
        </ToastProvider>
      </QueryClientProvider>,
    );
    fireEvent.click(await screen.findByRole('button', { name: '편지 쓰기' }));
    drafts.unmount();
    openWritePage();

    expect(question()).toBeInTheDocument();
  });

  it('작성 화면에서 편지 쓰기를 누르면 다음에 열 때 묻지 않는다', async () => {
    saveDraft(writing);
    const page = openWritePage();
    startNew();
    page.unmount();
    openWritePage();

    expect(await bodyField()).toHaveValue(writing.body);
    expect(question()).toBeNull();
  });

  it('선택하는 동안 다른 탭에서 편지가 바뀌면 삭제하지 않고 다시 묻는다', () => {
    saveDraft(writing);
    reply();
    openWritePage();
    const other = { ...writing, draftId: 'other-draft', recipient: { name: '서연', uid: '9' } };
    saveDraft(other);

    choose('새로 쓰기');

    expect(readDraft()).toMatchObject(other);
    expect(question()).toHaveTextContent('서연');
  });

  it('저장 공간이 부족해도 이어 쓸지 묻고 답장 대상을 유지한다', async () => {
    saveDraft(writing);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    reply();
    openWritePage();

    choose('새로 쓰기');

    expect(await screen.findByLabelText('도윤에게 어떤 점이 고마웠나요?')).toHaveValue('');
  });

  it('새로 쓰기를 저장할 공간이 부족하면 쓰던 편지를 먼저 삭제한다', async () => {
    saveDraft(writing);
    reply();
    openWritePage();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });

    choose('새로 쓰기');

    expect(await screen.findByLabelText('도윤에게 어떤 점이 고마웠나요?')).toHaveValue('');
  });

  it('사진만 첨부한 초안도 이어 쓸지 묻는다', () => {
    saveDraft({ ...writing, body: '', photos: ['data:photo'] });

    startNew();
    openWritePage();

    expect(question()).toBeInTheDocument();
  });

  it.each([
    ['초안이 비어 있으면', () => saveDraft({ ...writing, body: ' ' })],
    [
      '발송하거나 임시 저장해 초안이 삭제됐으면',
      () => {
        saveDraft(writing);
        clearDraft();
      },
    ],
  ])('%s 묻지 않고 새로 쓴다', async (_name, prepare) => {
    prepare();
    reply();
    openWritePage();

    expect(await bodyField()).toHaveValue('');
    expect(screen.getByLabelText('도윤에게 어떤 점이 고마웠나요?')).toBeInTheDocument();
    expect(question()).toBeNull();
  });

  it('선택하지 않고 나갔다가 작성 화면을 다시 열면 쓰던 편지를 이어 쓴다', async () => {
    saveDraft(writing);
    reply();
    openWritePage().unmount();
    openWritePage();

    expect(await bodyField()).toHaveValue(writing.body);
    expect(question()).toBeNull();
  });
});
