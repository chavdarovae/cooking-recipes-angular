import {
    ChangeDetectionStrategy,
    Component,
    input,
    model,
    output,
} from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'rcp-modal',
    templateUrl: './modal.component.html',
    styleUrl: './modal.component.scss',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterModule],
})
export class ModalComponent {
    // inputs
    readonly show = model<boolean>(false);
    readonly entity = input<string>();

    // outputs
    readonly close = output<boolean>();

    onClose(confirmation?: boolean) {
        this.close.emit(!!confirmation);
        this.show.set(false);
    }
}
