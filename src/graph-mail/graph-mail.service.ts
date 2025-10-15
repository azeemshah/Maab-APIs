import { Injectable } from '@nestjs/common';
import { Client } from '@microsoft/microsoft-graph-client';
import { ClientSecretCredential } from '@azure/identity';
import { renderTemplate } from 'src/helpers';


@Injectable()
export class GraphMailService {
  private client: Client;

  constructor() {
    const credential = new ClientSecretCredential(
      process.env.AZURE_TENANT_ID!,
      process.env.AZURE_CLIENT_ID!,
      process.env.AZURE_CLIENT_SECRET!,
    );

    this.client = Client.initWithMiddleware({
      authProvider: {
        getAccessToken: async () => {
          const token = await credential.getToken('https://graph.microsoft.com/.default');
          return token.token;
        },
      },
    });
  }

  async sendMailTemplate(to: string, subject: string, template: string, context: any) {
    const html = renderTemplate(template, context);

    const mail = {
      message: {
        subject,
        body: { contentType: 'HTML', content: html },
        toRecipients: [{ emailAddress: { address: to } }],
      },
      saveToSentItems: 'true',
    };
    
    await this.client.api(`/users/${process.env.SENDER_EMAIL}/sendMail`).post(mail);
  }
}