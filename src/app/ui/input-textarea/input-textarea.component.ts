import { TitleCasePipe } from '@angular/common';
import {
    AfterViewInit,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    input,
    output,
    ViewChild,
} from '@angular/core';
import { ControlContainer, FormsModule, NgForm } from '@angular/forms';
import { debounceTime, distinctUntilChanged, fromEvent, map, tap } from 'rxjs';

@Component({
    selector: 'rcp-input-textarea',
    templateUrl: './input-textarea.component.html',
    styleUrl: './input-textarea.component.scss',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, TitleCasePipe],
    viewProviders: [
        {
            provide: ControlContainer,
            useExisting: NgForm,
        },
    ],
})
export class InputTextareaComponent implements AfterViewInit {
    // inputs
    readonly inpValue = input.required<string | undefined>();
    readonly modelName = input.required<string>();
    readonly inpType = input<'email' | 'number' | 'text' | 'password'>('text');
    readonly placeholder = input<string>('');
    readonly isTypeAhead = input<boolean>(false);
    readonly isDisabled = input<boolean>(false);
    readonly isRequired = input<boolean>(false);
    readonly label = input<string>();
    readonly pattern = input<string | RegExp>('');
    readonly minLength = input<number | null>(null);
    readonly maxLength = input<number | null>(null);

    // outputs
    readonly onInpChanged = output<string>();
    readonly onInpFocusedOut = output<string>();
    readonly onInpFocusedIn = output<string>();

    @ViewChild('inpTextareaRef') inpTextareaRef!: ElementRef;

    ngAfterViewInit(): void {
        if (this.inpTextareaRef?.nativeElement) {
            fromEvent<any>(this.inpTextareaRef?.nativeElement, 'keyup')
                .pipe(
                    map(
                        (event: Event) =>
                            (event.target as HTMLInputElement).value,
                    ),
                    debounceTime(this.isTypeAhead() ? 300 : 0),
                    distinctUntilChanged(),
                    tap((value) => this.onInpChanged.emit(value)),
                )
                .subscribe();
        }
    }
}
