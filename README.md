# Virgi

Aplicación web personal con React, Vite y Supabase.

## Desarrollo local

```bash
npm install
npm run dev -- --host 0.0.0.0
```

Configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` en `.env.local` usando `.env.example` como referencia. Las tablas y políticas del calendario se encuentran en `supabase/migrations/`.

Crea la cuenta privada de Virgi en Supabase Auth con el correo interno `virgi@example.com` (o el configurado en `VITE_SUPABASE_LOGIN_EMAIL`) y una contraseña elegida por ella. En la aplicación solo se solicita la contraseña. Desactiva el registro público de nuevas cuentas en Supabase. El calendario se guarda en Supabase y puedes utilizar la misma cuenta en otros dispositivos.

Pipa permite registrar o corregir los turnos por día con hora de entrada y salida, ver el calendario mensual y consultar estadísticas mensuales de horas, días, duración media y horas por semana. Los registros se guardan en la tabla `pipa_shifts` de Supabase.

```bash
npm run build
npm run lint
```
