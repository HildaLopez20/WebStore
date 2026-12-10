export type AddressType =
  | "envío"
  | "facturación";

export interface Address {
  id: number;
  user_id: number;
  tipo: AddressType;
  nombre_destinatario: string;
  telefono: string | null;
  pais: string;
  estado: string | null;
  ciudad: string;
  linea_direccion1: string;
  linea_direccion2: string | null;
  codigo_postal: string | null;
  is_default: boolean;
  creado_en?: string;
  actualizado_en?: string;
}

export interface AddressInput {
  tipo: AddressType;
  nombre_destinatario: string;
  telefono?: string;
  pais: string;
  estado?: string;
  ciudad: string;
  linea_direccion1: string;
  linea_direccion2?: string;
  codigo_postal?: string;
  is_default: boolean;
}

export type UpdateAddressInput =
  Partial<AddressInput>;