import { CommonModule } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    inject,
    OnInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from 'src/app/data-access/services/auth.service';
import { InputFieldComponent } from 'src/app/ui';

@Component({
    selector: 'rcp-login',
    templateUrl: './login.component.html',
    styleUrl: './login.component.scss',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, FormsModule, RouterModule, InputFieldComponent],
})
export class LoginComponent implements OnInit {
    private authService = inject(AuthService);
    private router = inject(Router);

    protected model: any = {
        email: '',
        password: '',
    };

    ngOnInit(): void {
        if (!this.authService.isCurrUserGuest()) {
            this.router.navigateByUrl('/');
        }
    }

    protected onLogin() {
        this.authService.login(this.model).subscribe();
    }
}
