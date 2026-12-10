export interface ProfileCustomer {
  identidad_cliente: number;
  nombre: string | null;
  apellido: string | null;
  email: string | null;
  telefono: string | null;
  direccion: string | null;
}

export interface Profile {
  id_usuario: number;
  usuario: string;
  estado: string;
  rol?: string | null;
  creado_en?: string;
  actualizado_en?: string;
  clientes: ProfileCustomer | null;
}

export interface UpdateProfileInput {
  first_name: string;
  last_name: string;
  phone?: string;
}

export interface ChangePasswordInput {
  current_password: string;
  new_password: string;
}