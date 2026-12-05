import { Button, Dock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';

type IdTakenDialogProps = { takenId: string | null; onClose: () => void };

export function IdTakenDialog({ takenId, onClose }: IdTakenDialogProps) {
  return (
    <Layer
      open={takenId !== null}
      onClose={onClose}
      data-name="id-taken"
      aria-labelledby="id-taken-title"
      aria-describedby="id-taken-body"
    >
      <Sheet center>
        <h2 className={ui.sheetTitle} id="id-taken-title">
          이미 사용 중인 ID예요
        </h2>
        <p className={ui.sheetBody} id="id-taken-body">
          {takenId === null
            ? '다른 ID를 입력해 주세요.'
            : `'${takenId}'은(는) 다른 사람이 쓰고 있어요. 다른 ID를 입력해 주세요.`}
        </p>
        <Dock>
          <Button block onClick={onClose}>
            확인
          </Button>
        </Dock>
      </Sheet>
    </Layer>
  );
}
