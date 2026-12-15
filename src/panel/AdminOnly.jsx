import { Navigate } from 'react-router-dom';

/**
 * Envuelve las vistas solo para administradores (crear y editar invitaciones, métricas, pagos,
 * solicitudes y clientes). Si la cuenta no es de administrador, vuelve a /panel sin mostrar nada.
 * Es solo la parte visible: el servidor y la base de datos también exigen is_admin.
 * PanelApp no lo muestra hasta saber si la cuenta es de administrador (sin "parpadeo").
 */
export default function AdminOnly({ isAdmin, children }) {
  if (!isAdmin) return <Navigate to="/panel" replace />;
  return children;
}
