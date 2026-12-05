import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Resend } from 'resend';
import { AppConfig } from '../../config/app.config';
import { RESEND_CLIENT } from './mail.constants';

const VERIFICATION_SUBJECT = 'Confirma tu cuenta en Indenance';
const PASSWORD_RESET_SUBJECT = 'Restablece tu contraseña en Indenance';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(
    @Inject(RESEND_CLIENT) private readonly client: Resend | null,
    private readonly config: AppConfig,
  ) {}

  get enabled(): boolean {
    return this.client !== null;
  }

  async sendVerificationEmail(
    to: string,
    name: string | undefined,
    link: string,
  ): Promise<void> {
    if (!this.client) {
      this.logger.warn(
        'RESEND_API_KEY not configured, skipping verification email',
      );
      return;
    }

    const firstName = escapeHtml(name?.split(' ')[0] ?? '');
    const greeting = firstName ? `Hola ${firstName},` : 'Hola,';

    await this.client.emails.send({
      from: this.config.emailFrom,
      to,
      subject: VERIFICATION_SUBJECT,
      html: `
        <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;">
          <h2>Confirma tu cuenta</h2>
          <p>${greeting}</p>
          <p>Para activar tu cuenta en Indenance, confirma tu dirección de correo haciendo click en el siguiente botón:</p>
          <p style="text-align:center;">
            <a href="${link}"
               style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:bold;">
              Verificar mi email
            </a>
          </p>
          <p style="color:#6b7280;font-size:13px;">
            Si no puedes ver el botón, copia y pega este enlace en tu navegador:<br/>
            ${link}
          </p>
          <p style="color:#6b7280;font-size:12px;">Si no creaste esta cuenta, puedes ignorar este correo.</p>
        </div>
      `,
    });
  }

  async sendPasswordResetEmail(
    to: string,
    name: string | undefined,
    link: string,
  ): Promise<void> {
    if (!this.client) {
      this.logger.warn(
        'RESEND_API_KEY not configured, skipping password reset email',
      );
      return;
    }

    const firstName = escapeHtml(name?.split(' ')[0] ?? '');
    const greeting = firstName ? `Hola ${firstName},` : 'Hola,';

    await this.client.emails.send({
      from: this.config.emailFrom,
      to,
      subject: PASSWORD_RESET_SUBJECT,
      html: `
        <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;">
          <h2>Restablece tu contraseña</h2>
          <p>${greeting}</p>
          <p>Recibimos una solicitud para restablecer la contraseña de tu cuenta en Indenance. Haz click en el siguiente botón para elegir una nueva:</p>
          <p style="text-align:center;">
            <a href="${link}"
               style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:bold;">
              Restablecer contraseña
            </a>
          </p>
          <p style="color:#6b7280;font-size:13px;">
            Si no puedes ver el botón, copia y pega este enlace en tu navegador:<br/>
            ${link}
          </p>
          <p style="color:#6b7280;font-size:12px;">El enlace expira en 1 hora. Si no solicitaste el cambio, puedes ignorar este correo.</p>
        </div>
      `,
    });
  }

  async sendCreditReminderEmail(
    to: string,
    name: string | undefined,
    args: {
      creditName: string;
      installmentNumber: number;
      amount: number;
      currency: string;
      dueAt: Date;
      isDue: boolean;
    },
  ): Promise<void> {
    if (!this.client) {
      this.logger.warn(
        'RESEND_API_KEY not configured, skipping credit reminder email',
      );
      return;
    }

    const firstName = escapeHtml(name?.split(' ')[0] ?? '');
    const greeting = firstName ? `Hola ${firstName},` : 'Hola,';
    const creditName = escapeHtml(args.creditName);
    const amount = `${(args.amount / 100).toFixed(2)} ${escapeHtml(args.currency)}`;
    const dueAt = args.dueAt.toISOString().slice(0, 10);
    const subject = args.isDue
      ? `Cuota vencida del crédito ${creditName}`
      : `Recordatorio de pago del crédito ${creditName}`;
    const headline = args.isDue ? 'Tienes una cuota vencida' : 'Próximo pago';
    const intro = args.isDue
      ? `La cuota #${args.installmentNumber} del crédito ${creditName} venció el ${dueAt}.`
      : `La cuota #${args.installmentNumber} del crédito ${creditName} vence el ${dueAt}.`;

    await this.client.emails.send({
      from: this.config.emailFrom,
      to,
      subject,
      html: `
        <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;">
          <h2>${headline}</h2>
          <p>${greeting}</p>
          <p>${intro}</p>
          <p><strong>Monto:</strong> ${amount}</p>
          <p style="color:#6b7280;font-size:12px;">Abre Indenance para revisar el crédito y registrar el pago.</p>
        </div>
      `,
    });
  }
}
