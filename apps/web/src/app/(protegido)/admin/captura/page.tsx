import { SePermitido } from '../../_casca/se-permitido';

import { PainelDaCaptura } from './painel-da-captura';

export default function PaginaDaCaptura() {
  return (
    <SePermitido permissao="admin:filas">
      <PainelDaCaptura />
    </SePermitido>
  );
}
