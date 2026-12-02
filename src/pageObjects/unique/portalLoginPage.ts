import { Page } from '@playwright/test';
import {
  isElementPresent,
  scrollToElementWaitAndJavaScriptClick,
  waitUntilElementNotFound,
  waitUntilVisible
} from '../../extensions/playwrightExtensions';

export interface PortalLoginConfig {
  readonly pageUrl: string;
  readonly userPassword: string;
}

/** Playwright page object for the employee portal login page. */
export class PortalLoginPage {
  private readonly usernameSelector = '#ctl00_MCPH_MainLogin_UserNameTextBox';
  private readonly passwordSelector = '#ctl00_MCPH_MainLogin_PasswordTextBox';
  private readonly signInButtonSelector = '#ctl00_MCPH_MainLogin_LoginButton';

  public constructor(
    private readonly page: Page,
    private readonly config: PortalLoginConfig
  ) {}

  public async login(username: string): Promise<Page> {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        return await this.employeeLogin(username);
      } catch {
        if (attempt === 2) {
          break;
        }

        await this.page.context().clearCookies();
        await this.page.goto(this.config.pageUrl);
        await waitUntilVisible(this.page, this.usernameSelector);
      }
    }

    throw new Error('Log-In Failed after retrying');
  }

  private async employeeLogin(username: string): Promise<Page> {
    await this.enterCredentials(username, this.config.userPassword);

    if (await isElementPresent(this.page, this.signInButtonSelector)) {
      await waitUntilVisible(this.page, this.usernameSelector);
      await (await waitUntilVisible(this.page, this.passwordSelector)).fill(this.config.userPassword);
      await scrollToElementWaitAndJavaScriptClick(this.page, this.signInButtonSelector);
    } else {
      await waitUntilElementNotFound(this.page, this.usernameSelector);
    }

    return this.page;
  }

  public async employeeFirstTimeLogin(username: string, password: string): Promise<Page> {
    await this.enterCredentials(username, password);

    const signInButtonPresent = await isElementPresent(this.page, this.signInButtonSelector);
    if (signInButtonPresent) {
      await scrollToElementWaitAndJavaScriptClick(this.page, this.signInButtonSelector);

      try {
        await waitUntilVisible(this.page, this.usernameSelector);
        await (await waitUntilVisible(this.page, this.passwordSelector)).fill(password);
        await scrollToElementWaitAndJavaScriptClick(this.page, this.signInButtonSelector);
      } catch (error) {
        console.log(error);
      }
    } else {
      await waitUntilElementNotFound(this.page, this.usernameSelector);
    }

    return this.page;
  }

  public async loginToChangeExpiredPassword(username: string, password: string): Promise<Page> {
    await this.enterCredentials(username, password);
    return this.page;
  }

  public async loginEmployeeHomeScreen(username: string): Promise<Page> {
    await this.enterCredentials(username, this.config.userPassword);
    return this.page;
  }

  public async leaverLogin(leaverUsername: string): Promise<Page> {
    await this.enterCredentials(leaverUsername, this.config.userPassword);

    if (await isElementPresent(this.page, this.signInButtonSelector)) {
      await waitUntilVisible(this.page, this.usernameSelector);
      await (await waitUntilVisible(this.page, this.passwordSelector)).fill(this.config.userPassword);
      await scrollToElementWaitAndJavaScriptClick(this.page, this.signInButtonSelector);
    } else {
      await waitUntilElementNotFound(this.page, this.usernameSelector);
    }

    return this.page;
  }

  private async enterCredentials(username: string, password: string): Promise<void> {
    await (await waitUntilVisible(this.page, this.usernameSelector)).fill(username);
    await (await waitUntilVisible(this.page, this.passwordSelector)).fill(password);
    await scrollToElementWaitAndJavaScriptClick(this.page, this.signInButtonSelector);
  }
}
