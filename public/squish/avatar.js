// The facial landmarks use the same normalized coordinates as the interactive mesh.
const hair = "M244 551 Q214 446 250 350 Q213 340 210 300 Q245 317 279 279 Q338 213 407 224 Q387 198 362 202 Q426 152 508 201 Q590 157 652 210 Q723 207 746 284 Q804 323 766 424 L744 548 L701 476 Q721 392 636 362 Q500 427 375 386 Q315 427 291 525Z";
export function avatarSource(name) {
  const mask = name.endsWith("-hair");
  const surprised = name === "held" || name === "dazed";
  const wince = name === "pulled";
  const mouth = surprised ? '<ellipse cx="517" cy="673" rx="35" ry="30" fill="#512922"/>' : '<path d="'+(wince?'M459 678 Q508 630 572 666 L559 685 Q506 675 459 683Z':name==='fedUp'?'M470 671 Q521 661 568 669':'M466 659 Q518 697 573 651')+'" fill="none" stroke="#773d32" stroke-width="9" stroke-linecap="round"/>';
  const drawing = mask ? '<rect width="1024" height="1024"/><path fill="white" d="'+hair+'"/>' : `
    <defs><linearGradient id="skin" x2=".82" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#f4c196"/><stop offset=".6" stop-color="#ce926a"/><stop offset="1" stop-color="#ae7354"/></linearGradient></defs>
    <path fill="#27272a" d="M105 1024 Q115 894 300 845 L432 802 H609 L736 851 Q887 885 924 1024Z"/>
    <path fill="#ac7354" d="M424 713 H604 L614 817 Q537 913 421 823Z"/>
    <path fill="#343538" d="M390 824 Q496 937 637 826 L661 841 Q546 974 365 843Z"/>
    <g fill="#cc8e68"><ellipse cx="277" cy="596" rx="49" ry="64"/><ellipse cx="746" cy="592" rx="46" ry="65"/></g>
    <path fill="url(#skin)" d="M266 484 Q247 303 505 286 Q758 274 750 485 L721 648 Q694 735 584 783 Q516 819 440 783 Q322 738 294 642Z"/>
    <path fill="#352927" d="M292 592 Q332 677 378 687 Q420 694 444 716 Q519 751 592 709 Q688 681 730 584 Q718 717 600 780 Q513 830 429 778 Q317 722 292 634Z"/>
    <path fill="#242126" d="${hair}"/><path fill="#494148" d="M278 342 Q355 236 469 263 Q354 270 278 360ZM433 264 Q543 195 629 242 Q532 226 433 280Z"/>
    <g fill="#292326"><path d="M311 470 Q364 432 442 469 Q371 462 314 486Z"/><path d="M567 465 Q634 422 696 453 L696 468 Q634 448 567 478Z"/></g>
    <g stroke="#211e24" stroke-width="10" fill="#383337"><path d="M294 504 Q363 477 448 498 Q454 572 389 578 Q320 586 304 539Z"/><path d="M552 493 Q617 465 710 478 L698 533 Q663 571 602 554 Q558 546 552 493Z"/><path fill="none" d="M447 507 Q498 481 553 503"/></g>
    <g stroke="#898080" opacity=".55" stroke-width="7"><path d="M327 515l40-9m214-6 41-9"/></g>
    <path fill="none" stroke="#a56b50" stroke-width="7" stroke-linecap="round" d="M507 535 Q486 603 491 616 Q512 632 539 609"/>
    <path fill="#352927" d="M449 659 Q471 628 500 636 L515 643 Q541 620 583 647 L599 661 Q552 646 514 655 Q477 647 449 659Z"/>${mouth}`;
  return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">'+drawing+'</svg>');
}
