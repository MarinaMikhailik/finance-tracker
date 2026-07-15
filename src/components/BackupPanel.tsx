import { useRef, useState } from 'react';

import {
  downloadBackupFile,
  readBackupFile,
  restoreBackup,
} from '../utils/backup';

export function BackupPanel() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [error, setError] = useState('');

  async function handleImportFile(file: File) {
    try {
      setError('');

      const backup = await readBackupFile(file);

      const shouldRestore = window.confirm(
        'Загрузить данные из файла? Текущие данные будут заменены.'
      );

      if (!shouldRestore) {
        return;
      }

      restoreBackup(backup);

      window.location.reload();
    } catch {
      setError('Не удалось загрузить файл. Проверьте, что это корректный JSON backup.');
    }
  }

  return (
    <section className="backup-panel">
      <div>
        <h2>Резервная копия</h2>
        <p>
          Можно выгрузить данные в JSON или восстановить их из ранее сохранённого
          файла.
        </p>
      </div>

      <div className="backup-actions">
        <button
          className="backup-button"
          type="button"
          onClick={downloadBackupFile}
        >
          Скачать JSON
        </button>

        <button
          className="backup-button backup-button-secondary"
          type="button"
          onClick={() => fileInputRef.current?.click()}
        >
          Загрузить JSON
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="backup-file-input"
          onChange={(event) => {
            const file = event.target.files?.[0];

            if (!file) {
              return;
            }

            handleImportFile(file);

            event.target.value = '';
          }}
        />
      </div>

      {error && <p className="backup-error">{error}</p>}
    </section>
  );
}