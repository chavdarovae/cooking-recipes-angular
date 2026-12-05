import { NgClass } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { InputSelectComponent } from '../input-select/input-select.component';
import { IMetaDataListRes, PAGINATION } from 'src/app/utils';

@Component({
    selector: 'rcp-pagination',
    standalone: true,
    templateUrl: './pagination.component.html',
    styleUrl: './pagination.component.scss',
    imports: [NgClass, InputSelectComponent],
})
export class PaginationComponent {
    // inputs
    readonly paging = input.required<IMetaDataListRes | undefined>();
    readonly pagingSizeOptions = PAGINATION.pageSizeOptions;

    // outputs
    readonly onPagingChange = output<{ page: number; pageSize: number }>();

    // computed
    protected readonly maxCount = computed<number>(() => {
        if (!this.paging()) {
            return 0;
        }
        return Math.min(
            this.paging()!.page * this.paging()!.pageSize,
            this.paging()!.total,
        );
    });
    protected readonly minCount = computed<number>(() => {
        if (!this.paging()) {
            return 0;
        }
        return Math.max((this.paging()!.page - 1) * this.paging()!.pageSize, 1);
    });

    protected onPageSizeOptionsChanged(event: number) {
        this.onPagingChange.emit({ page: 1, pageSize: +event });
    }
}
